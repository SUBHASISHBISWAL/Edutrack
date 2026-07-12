import sys
import json
import urllib.request
import urllib.error

BASE_URL = "http://127.0.0.1:8000"

def make_request(url, method='GET', payload=None, headers=None):
    if headers is None:
        headers = {}
    if 'Content-Type' not in headers and payload is not None:
        headers['Content-Type'] = 'application/json'
    
    data = None
    if payload is not None:
        data = json.dumps(payload).encode('utf-8')
        
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            status_code = response.getcode()
            response_text = response.read().decode('utf-8')
            try:
                response_json = json.loads(response_text)
            except:
                response_json = {}
            return status_code, response_json, response_text
    except urllib.error.HTTPError as e:
        status_code = e.getcode()
        response_text = e.read().decode('utf-8')
        try:
            response_json = json.loads(response_text)
        except:
            response_json = {}
        return status_code, response_json, response_text
    except Exception as e:
        return 0, {}, str(e)

def run_tests():
    print("--- STARTING END-TO-END AUTH & PASSWORD CHANGE VERIFICATION ---")

    # 1. Test Admin Signup checks
    admin_signup_payload = {
        "name": "Admin Tester",
        "email": "admin.tester@edutrack.com",
        "password": "adminpassword123",
        "role": "admin"
    }
    
    print("\n[Test 1] Attempting to signup an admin user...")
    status, res_json, res_text = make_request(f"{BASE_URL}/signup", method='POST', payload=admin_signup_payload)
    if status in [201, 403]:
        print(f"Success/Allowed: Status {status} ({res_json.get('detail', 'Created successfully')})")
    else:
        print(f"FAIL: Unexpected status {status}: {res_text}")
        sys.exit(1)

    # 2. Check student signup block
    student_signup_payload = {
        "name": "Student Bad",
        "email": "bad.student@edutrack.com",
        "password": "studentpassword123",
        "role": "student"
    }
    print("\n[Test 2] Verifying student self-registration block...")
    status, res_json, res_text = make_request(f"{BASE_URL}/signup", method='POST', payload=student_signup_payload)
    if status == 403:
        print("Success: Student self-registration blocked with 403 Forbidden.")
    else:
        print(f"FAIL: Student signup returned {status}: {res_text}")
        sys.exit(1)

def database_driven_test():
    # Since we have database models locally, let's use the local db session to manage test user creation.
    # This is 100% reliable and doesn't conflict with existing database records.
    from app.database import SessionLocal
    from app.models.user import User
    from app.models.student import Student
    from app.models.profile import Profile
    from app.utils.auth import get_password_hash

    db = SessionLocal()
    try:
        print("\n--- DATABASE DRIVEN VERIFICATION ---")
        # Ensure we have a test admin
        test_admin_email = "dbadmin@edutrack.com"
        admin_user = db.query(User).filter(User.email == test_admin_email).first()
        if not admin_user:
            admin_user = User(
                name="DB Admin",
                email=test_admin_email,
                password=get_password_hash("admin123"),
                role="admin",
                must_change_password=False
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)
            profile = Profile(user_id=admin_user.id)
            db.add(profile)
            db.commit()
            print(f"Created test admin: {test_admin_email}")
        else:
            admin_user.password = get_password_hash("admin123")
            db.commit()
            print(f"Reset test admin password: {test_admin_email}")

        # Now authenticate as admin via HTTP
        print("\n[Step 1] Logging in as DB Admin via API...")
        status, login_res, login_text = make_request(f"{BASE_URL}/login", method='POST', payload={
            "email": test_admin_email,
            "password": "admin123"
        })
        assert status == 200, f"Login failed: {login_text}"
        admin_token = login_res["access_token"]
        print("Authenticated. Token acquired.")

        # Create a test student using Admin token
        test_student_email = "dbstudent@edutrack.com"
        # Delete existing first to reset state
        existing_stud = db.query(Student).filter(Student.email == test_student_email).first()
        if existing_stud:
            db.delete(existing_stud)
        existing_stud_user = db.query(User).filter(User.email == test_student_email).first()
        if existing_stud_user:
            db.delete(existing_stud_user)
        db.commit()

        print("\n[Step 2] Admin creating a new student via API...")
        headers = {"Authorization": f"Bearer {admin_token}"}
        student_payload = {
            "student_id": "STU9999",
            "name": "DB Test Student",
            "email": test_student_email,
            "course": "Physics",
            "department": "Science",
            "age": 20,
            "password": "student123"
        }
        status, create_res, create_text = make_request(f"{BASE_URL}/students", method='POST', payload=student_payload, headers=headers)
        assert status == 201, f"Failed to create student: {create_text}"
        print("Student created successfully.")

        # Try to login as student using default password
        print("\n[Step 3] Logging in as Student using temporary password...")
        status, s_login_res, s_login_text = make_request(f"{BASE_URL}/login", method='POST', payload={
            "email": test_student_email,
            "password": "student123"
        })
        assert status == 200, f"Student login failed: {s_login_text}"
        assert s_login_res["must_change_password"] is True, "must_change_password flag should be True on first login"
        student_token = s_login_res["access_token"]
        print("Logged in. must_change_password = True verified.")

        # Verify user /me returns must_change_password = True
        print("\n[Step 4] Checking /me endpoint for student...")
        student_headers = {"Authorization": f"Bearer {student_token}"}
        status, me_res, me_text = make_request(f"{BASE_URL}/me", method='GET', headers=student_headers)
        assert status == 200
        assert me_res["must_change_password"] is True
        assert me_res["is_active"] is True
        print("/me must_change_password = True verified.")

        # Call change-password API
        print("\n[Step 5] Changing student password via /profile/change-password...")
        status, change_res, change_text = make_request(
            f"{BASE_URL}/profile/change-password",
            method='POST',
            payload={
                "current_password": "student123",
                "new_password": "NewSecurePassword123",
                "confirm_password": "NewSecurePassword123"
            },
            headers=student_headers
        )
        assert status == 200, f"Password change failed: {change_text}"
        print("Password changed successfully.")

        # Try to login with temporary password again (must fail)
        print("\n[Step 6] Verifying old temporary password no longer works...")
        status, old_res, old_text = make_request(f"{BASE_URL}/login", method='POST', payload={
            "email": test_student_email,
            "password": "student123"
        })
        assert status == 401
        print("Temporary password successfully invalidated.")

        # Login with new password
        print("\n[Step 7] Logging in with new password...")
        status, new_res, new_text = make_request(f"{BASE_URL}/login", method='POST', payload={
            "email": test_student_email,
            "password": "NewSecurePassword123"
        })
        assert status == 200
        assert new_res["must_change_password"] is False
        new_student_token = new_res["access_token"]
        print("Login success. must_change_password = False verified.")

        # Verify user /me now returns must_change_password = False
        print("\n[Step 8] Checking /me endpoint for student after password change...")
        new_student_headers = {"Authorization": f"Bearer {new_student_token}"}
        status, new_me_res, new_me_text = make_request(f"{BASE_URL}/me", method='GET', headers=new_student_headers)
        assert status == 200
        assert new_me_res["must_change_password"] is False
        print("/me must_change_password = False verified.")

        # Deactivate student account by admin
        print("\n[Step 9] Admin deactivating student account...")
        student_user = db.query(User).filter(User.email == test_student_email).first()
        status, status_res, status_text = make_request(
            f"{BASE_URL}/users/{student_user.id}/status",
            method='PATCH',
            payload={"is_active": False},
            headers=headers
        )
        assert status == 200
        print("Student account deactivated.")

        # Verify student login now returns 403 Forbidden
        print("\n[Step 10] Verifying deactivated student login fails...")
        status, d_res, d_text = make_request(f"{BASE_URL}/login", method='POST', payload={
            "email": test_student_email,
            "password": "NewSecurePassword123"
        })
        assert status == 403
        print("Deactivated student login failed with 403 verified.")

        # Cleanup test data
        db.delete(student_user)
        student_rec = db.query(Student).filter(Student.email == test_student_email).first()
        if student_rec:
            db.delete(student_rec)
        db.delete(admin_user)
        db.commit()
        print("\nCleanup database test records completed.")

        print("\n>>> ALL PORTAL PASSWORD FORCE AND RBAC SECURITY TESTS PASSED! <<<")

    finally:
        db.close()

if __name__ == "__main__":
    run_tests()
    database_driven_test()
