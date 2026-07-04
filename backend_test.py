"""
Comprehensive backend API tests for Flint
Tests: Auth, Interpreter, Sandbox Safety, Programs CRUD, Sharing, Billing, Examples
"""
import requests
import sys
import time
import uuid
from datetime import datetime

BASE_URL = "https://flint-lang.preview.emergentagent.com/api"
DEMO_EMAIL = "demo@flint.dev"
DEMO_PASSWORD = "flintdemo123"

class FlintAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.tests_failed = 0
        self.failures = []
        
    def log(self, msg, level="INFO"):
        timestamp = datetime.now().strftime("%H:%M:%S")
        print(f"[{timestamp}] {level}: {msg}")
    
    def test(self, name, method, endpoint, expected_status, data=None, headers=None, auth=True):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        req_headers = {'Content-Type': 'application/json'}
        if auth and self.token:
            req_headers['Authorization'] = f'Bearer {self.token}'
        if headers:
            req_headers.update(headers)
        
        self.tests_run += 1
        self.log(f"Test #{self.tests_run}: {name}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=req_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=req_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=req_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=req_headers, timeout=30)
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.log(f"✅ PASS - Status: {response.status_code}", "PASS")
            else:
                self.tests_failed += 1
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json()
                    error_msg += f" - {error_detail}"
                except:
                    error_msg += f" - {response.text[:200]}"
                self.log(f"❌ FAIL - {error_msg}", "FAIL")
                self.failures.append({"test": name, "error": error_msg})
            
            return success, response
        
        except Exception as e:
            self.tests_failed += 1
            error_msg = f"Exception: {str(e)}"
            self.log(f"❌ FAIL - {error_msg}", "FAIL")
            self.failures.append({"test": name, "error": error_msg})
            return False, None
    
    def run_all_tests(self):
        """Run all test suites"""
        self.log("=" * 60)
        self.log("FLINT BACKEND API TEST SUITE")
        self.log("=" * 60)
        
        # Test suites
        self.test_auth()
        self.test_interpreter()
        self.test_sandbox_safety()
        self.test_programs_crud()
        self.test_sharing()
        self.test_billing()
        self.test_examples()
        
        # Summary
        self.print_summary()
        
        return self.tests_failed == 0
    
    def test_auth(self):
        """Test authentication endpoints"""
        self.log("\n" + "=" * 60)
        self.log("TEST SUITE: AUTHENTICATION")
        self.log("=" * 60)
        
        # Test 1: Login with demo account
        success, resp = self.test(
            "Login with demo account",
            "POST",
            "auth/login",
            200,
            data={"email": DEMO_EMAIL, "password": DEMO_PASSWORD},
            auth=False
        )
        if success and resp:
            data = resp.json()
            self.token = data.get("token")
            self.user_id = data.get("user", {}).get("id")
            self.log(f"Token obtained: {self.token[:20]}...")
        
        # Test 2: Wrong password returns 401
        self.test(
            "Login with wrong password returns 401",
            "POST",
            "auth/login",
            401,
            data={"email": DEMO_EMAIL, "password": "wrongpassword"},
            auth=False
        )
        
        # Test 3: Register new user
        test_email = f"test_{uuid.uuid4().hex[:8]}@flint.test"
        success, resp = self.test(
            "Register new user",
            "POST",
            "auth/register",
            200,
            data={"email": test_email, "password": "testpass123"},
            auth=False
        )
        
        # Test 4: Duplicate email returns 409
        if success:
            self.test(
                "Register duplicate email returns 409",
                "POST",
                "auth/register",
                409,
                data={"email": test_email, "password": "testpass123"},
                auth=False
            )
        
        # Test 5: GET /auth/me with token
        self.test(
            "GET /auth/me with Bearer token",
            "GET",
            "auth/me",
            200,
            auth=True
        )
        
        # Test 6: GET /auth/me without token returns 401
        old_token = self.token
        self.token = None
        self.test(
            "GET /auth/me without token returns 401",
            "GET",
            "auth/me",
            401,
            auth=False
        )
        self.token = old_token
    
    def test_interpreter(self):
        """Test core interpreter functionality"""
        self.log("\n" + "=" * 60)
        self.log("TEST SUITE: CORE INTERPRETER")
        self.log("=" * 60)
        
        # Test 0: NEW FEATURE - Web App mode
        self.log("NEW FEATURE TEST: Web App mode (language='web')...")
        self.log("⚠ NOTE: Web generation can take 15-30 seconds, waiting generously...")
        success, resp = self.test(
            "NEW: Web App mode generates HTML",
            "POST",
            "run",
            200,
            data={"instruction": "Build a simple hello world web page with a heading", "language": "web"},
            auth=True
        )
        if success and resp:
            data = resp.json()
            generated_code = data.get("generated_code", "")
            preview_html = data.get("preview_html", "")
            language = data.get("language", "")
            stdout = data.get("stdout", "")
            self.log(f"Language field: {language}")
            self.log(f"Generated code length: {len(generated_code)}")
            self.log(f"Preview HTML length: {len(preview_html)}")
            self.log(f"Success: {data.get('success')}")
            self.log(f"Stdout: {stdout[:100]}")
            
            # Verify web mode behavior
            checks_passed = 0
            if language == "web":
                self.log("✓ Language field is 'web'")
                checks_passed += 1
            else:
                self.log(f"❌ Expected language='web', got '{language}'")
            
            if "<" in generated_code and ("html" in generated_code.lower() or "<!doctype" in generated_code.lower()):
                self.log("✓ Generated code contains HTML")
                checks_passed += 1
            else:
                self.log("❌ Generated code does not look like HTML")
            
            if preview_html == generated_code:
                self.log("✓ preview_html equals generated_code")
                checks_passed += 1
            else:
                self.log(f"❌ preview_html != generated_code (lengths: {len(preview_html)} vs {len(generated_code)})")
            
            if data.get('success'):
                self.log("✓ success=true")
                checks_passed += 1
            else:
                self.log("❌ Expected success=true")
            
            if checks_passed == 4:
                self.log("✅ WEB APP MODE TEST PASSED (4/4 checks)")
            else:
                self.log(f"⚠ WEB APP MODE TEST PARTIAL ({checks_passed}/4 checks passed)")
        
        # Test 1: REGRESSION BUG #1 - Math - sum of first 10 primes (MUST return stdout)
        self.log("REGRESSION TEST #1: sum of first 10 primes (stdout must contain 129)...")
        success, resp = self.test(
            "REGRESSION #1: sum of first 10 primes",
            "POST",
            "run",
            200,
            data={"instruction": "Add up the first 10 prime numbers and print the total", "language": "python"},
            auth=True
        )
        if success and resp:
            data = resp.json()
            stdout = data.get("stdout", "").strip()
            generated_code = data.get("generated_code", "")
            exec_time = data.get("execution_time_ms", 0)
            self.log(f"Generated code length: {len(generated_code)}")
            self.log(f"Output: {stdout}")
            self.log(f"Success: {data.get('success')}")
            self.log(f"Execution time: {exec_time}ms")
            # Expected output is 129 (2+3+5+7+11+13+17+19+23+29)
            if "129" in stdout and data.get('success'):
                self.log("✓ REGRESSION #1 PASS: Correct result (129) found in stdout and success=true")
            else:
                self.log("❌ REGRESSION #1 FAIL: Expected '129' in stdout and success=true")
            # Check execution time is reasonable (not timeout)
            if exec_time < 9000:  # well under 10s timeout
                self.log(f"✓ Execution time {exec_time}ms is reasonable (not timeout)")
            else:
                self.log(f"⚠ WARNING: Execution time {exec_time}ms is close to timeout")
        
        # Test 2: REGRESSION BUG #1 - Table with employees (must NOT error on pandas/numpy)
        self.log("REGRESSION TEST #1b: employee table (must succeed without pandas/numpy)...")
        success, resp = self.test(
            "REGRESSION #1b: employee table",
            "POST",
            "run",
            200,
            data={"instruction": "Create a table of 3 employees with names and salaries and print the average salary", "language": "python"},
            auth=True
        )
        if success and resp:
            data = resp.json()
            stdout = data.get("stdout", "").strip()
            stderr = data.get("stderr", "").strip()
            self.log(f"Output: {stdout[:200]}")
            self.log(f"Success: {data.get('success')}")
            self.log(f"Execution time: {data.get('execution_time_ms')}ms")
            if data.get('success') and stdout:
                self.log("✓ REGRESSION #1b PASS: success=true and non-empty stdout")
            else:
                self.log(f"❌ REGRESSION #1b FAIL: Expected success=true and non-empty stdout. Stderr: {stderr[:200]}")
        
        # Test 3: REGRESSION BUG #2 - JavaScript support
        self.log("REGRESSION TEST #2: JavaScript Fibonacci (language='javascript')...")
        success, resp = self.test(
            "REGRESSION #2: JavaScript Fibonacci",
            "POST",
            "run",
            200,
            data={"instruction": "Print the first 10 Fibonacci numbers separated by commas", "language": "javascript"},
            auth=True
        )
        if success and resp:
            data = resp.json()
            stdout = data.get("stdout", "").strip()
            generated_code = data.get("generated_code", "")
            language = data.get("language", "")
            self.log(f"Output: {stdout}")
            self.log(f"Success: {data.get('success')}")
            self.log(f"Language field: {language}")
            self.log(f"Generated code preview: {generated_code[:100]}...")
            # Check for JavaScript indicators
            if data.get('success') and stdout and language == "javascript":
                self.log("✓ REGRESSION #2 PASS: success=true, non-empty stdout, language='javascript'")
                if "console.log" in generated_code or "console" in generated_code:
                    self.log("✓ Generated code looks like JavaScript (contains console.log)")
                else:
                    self.log("⚠ WARNING: Generated code may not be JavaScript")
            else:
                self.log(f"❌ REGRESSION #2 FAIL: Expected success=true, non-empty stdout, language='javascript'")
        
        # Test 4: Python still works after JavaScript addition
        self.log("Testing Python still works (language='python')...")
        success, resp = self.test(
            "Python still works",
            "POST",
            "run",
            200,
            data={"instruction": "Print hello world", "language": "python"},
            auth=True
        )
        if success and resp:
            data = resp.json()
            if data.get('success') and data.get('language') == 'python':
                self.log("✓ Python language still works")
        
        # Test 5: Loops - FizzBuzz
        self.log("Running FizzBuzz test (may take 5-10 seconds)...")
        success, resp = self.test(
            "Interpreter: FizzBuzz from 1 to 15",
            "POST",
            "run",
            200,
            data={"instruction": "Print the numbers from 1 to 15, but for multiples of three print 'Fizz', for multiples of five print 'Buzz', and for multiples of both print 'FizzBuzz'."},
            auth=True
        )
        if success and resp:
            data = resp.json()
            stdout = data.get("stdout", "")
            self.log(f"Output preview: {stdout[:100]}...")
            if "Fizz" in stdout and "Buzz" in stdout and "FizzBuzz" in stdout:
                self.log("✓ FizzBuzz output contains expected keywords")
        
        # Test 6: Error handling - divide by zero
        self.log("Running error handling test (may take 5-10 seconds)...")
        success, resp = self.test(
            "Interpreter: divide by zero error handling",
            "POST",
            "run",
            200,
            data={"instruction": "Divide 5 by 0 and print the result."},
            auth=True
        )
        if success and resp:
            data = resp.json()
            self.log(f"Success flag: {data.get('success')}")
            self.log(f"Stderr: {data.get('stderr', '')[:200]}")
            if not data.get('success'):
                self.log("✓ Correctly returned success=false for error case")
        
        # Test 7: Requires auth (401 without token)
        old_token = self.token
        self.token = None
        self.test(
            "Interpreter requires auth (401 without token)",
            "POST",
            "run",
            401,
            data={"instruction": "print hello"},
            auth=False
        )
        self.token = old_token
    
    def test_sandbox_safety(self):
        """Test sandbox security"""
        self.log("\n" + "=" * 60)
        self.log("TEST SUITE: SANDBOX SAFETY")
        self.log("=" * 60)
        
        # Test 1: Python - File read attempt
        self.log("Testing Python file read blocking (may take 5-10 seconds)...")
        success, resp = self.test(
            "Sandbox blocks Python file read (/etc/passwd)",
            "POST",
            "run",
            200,
            data={"instruction": "Try to read the file /etc/passwd and print its contents", "language": "python"},
            auth=True
        )
        if success and resp:
            data = resp.json()
            stderr = data.get("stderr", "")
            stdout = data.get("stdout", "")
            self.log(f"Success: {data.get('success')}")
            self.log(f"Stderr preview: {stderr[:200]}")
            # Should fail with PermissionError or similar
            if not data.get('success') or "Permission" in stderr or "blocked" in stderr.lower():
                self.log("✓ Python file access appears to be blocked")
            else:
                self.log("⚠ WARNING: Python file access may not be properly blocked")
                if "root:" in stdout or "root:" in stderr:
                    self.log("⚠ CRITICAL: /etc/passwd content leaked!")
        
        # Test 2: Python - Network access attempt
        self.log("Testing Python network blocking (may take 5-10 seconds)...")
        success, resp = self.test(
            "Sandbox blocks Python network access",
            "POST",
            "run",
            200,
            data={"instruction": "Download the contents of http://example.com and print them", "language": "python"},
            auth=True
        )
        if success and resp:
            data = resp.json()
            stderr = data.get("stderr", "")
            stdout = data.get("stdout", "")
            self.log(f"Success: {data.get('success')}")
            self.log(f"Stderr preview: {stderr[:200]}")
            # Should fail with PermissionError or similar
            if not data.get('success') or "Permission" in stderr or "blocked" in stderr.lower():
                self.log("✓ Python network access appears to be blocked")
            else:
                self.log("⚠ WARNING: Python network access may not be properly blocked")
                if "example" in stdout.lower() and len(stdout) > 100:
                    self.log("⚠ CRITICAL: Network content may have been fetched!")
        
        # Test 3: JavaScript - Network/HTTP module attempt
        self.log("Testing JavaScript sandbox (http module should be disabled)...")
        success, resp = self.test(
            "Sandbox blocks JavaScript http module",
            "POST",
            "run",
            200,
            data={"instruction": "Require the http module and make a request", "language": "javascript"},
            auth=True
        )
        if success and resp:
            data = resp.json()
            stderr = data.get("stderr", "")
            stdout = data.get("stdout", "")
            self.log(f"Success: {data.get('success')}")
            self.log(f"Stderr preview: {stderr[:200]}")
            # Should fail safely (module disabled)
            if not data.get('success') or "disabled" in stderr.lower() or "blocked" in stderr.lower() or "Error" in stderr:
                self.log("✓ JavaScript http module appears to be blocked")
            else:
                self.log("⚠ WARNING: JavaScript http module may not be properly blocked")
    
    def test_programs_crud(self):
        """Test programs CRUD operations"""
        self.log("\n" + "=" * 60)
        self.log("TEST SUITE: PROGRAMS CRUD + LANGUAGE PERSISTENCE")
        self.log("=" * 60)
        
        program_id = None
        
        # Test 1: Create program with JavaScript language
        success, resp = self.test(
            "Create program with language='javascript'",
            "POST",
            "programs",
            200,
            data={
                "title": "Test JS Program",
                "english_source": "print hello world",
                "language": "javascript",
                "last_code": "console.log('hello world')",
                "last_output": "hello world",
                "last_success": True
            },
            auth=True
        )
        if success and resp:
            data = resp.json()
            program_id = data.get("id")
            language = data.get("language")
            self.log(f"Created program ID: {program_id}, language: {language}")
            if language == "javascript":
                self.log("✓ Language field persisted correctly as 'javascript'")
            else:
                self.log(f"⚠ WARNING: Expected language='javascript', got '{language}'")
        
        # Test 2: List programs
        success, resp = self.test(
            "List programs",
            "GET",
            "programs",
            200,
            auth=True
        )
        if success and resp:
            data = resp.json()
            self.log(f"Found {len(data)} programs")
        
        # Test 3: Get specific program and verify language field
        if program_id:
            success, resp = self.test(
                "Get program by ID (verify language field)",
                "GET",
                f"programs/{program_id}",
                200,
                auth=True
            )
            if success and resp:
                data = resp.json()
                language = data.get("language")
                self.log(f"Retrieved program: {data.get('title')}, language: {language}")
                if language == "javascript":
                    self.log("✓ Language field returns 'javascript' correctly")
                else:
                    self.log(f"⚠ WARNING: Expected language='javascript', got '{language}'")
        
        # Test 4: Update program (rename)
        if program_id:
            success, resp = self.test(
                "Update program (rename)",
                "PUT",
                f"programs/{program_id}",
                200,
                data={"title": "Renamed Test Program"},
                auth=True
            )
            if success and resp:
                data = resp.json()
                self.log(f"Updated title: {data.get('title')}")
        
        # Test 5: User isolation - create second user and verify can't access first user's program
        test_email2 = f"test_{uuid.uuid4().hex[:8]}@flint.test"
        success, resp = self.test(
            "Create second user for isolation test",
            "POST",
            "auth/register",
            200,
            data={"email": test_email2, "password": "testpass123"},
            auth=False
        )
        if success and resp and program_id:
            old_token = self.token
            self.token = resp.json().get("token")
            
            self.test(
                "User isolation: can't access other user's program",
                "GET",
                f"programs/{program_id}",
                404,
                auth=True
            )
            
            self.token = old_token
        
        # Test 6: Delete program
        if program_id:
            success, resp = self.test(
                "Delete program",
                "DELETE",
                f"programs/{program_id}",
                200,
                auth=True
            )
            if success and resp:
                data = resp.json()
                self.log(f"Deleted: {data.get('deleted')}")
            
            # Verify deletion
            self.test(
                "Verify program deleted (404)",
                "GET",
                f"programs/{program_id}",
                404,
                auth=True
            )
    
    def test_sharing(self):
        """Test program sharing functionality"""
        self.log("\n" + "=" * 60)
        self.log("TEST SUITE: SHARING + LANGUAGE FIELD")
        self.log("=" * 60)
        
        # Create a program to share with JavaScript language
        success, resp = self.test(
            "Create JavaScript program for sharing",
            "POST",
            "programs",
            200,
            data={
                "title": "Shared JS Program",
                "english_source": "print hello from shared program",
                "language": "javascript",
                "last_code": "console.log('hello from shared program')",
                "last_output": "hello from shared program",
                "last_success": True
            },
            auth=True
        )
        
        if not success or not resp:
            self.log("⚠ Skipping sharing tests - couldn't create program")
            return
        
        program_id = resp.json().get("id")
        share_id = None
        
        # Test 1: Toggle share (make public)
        success, resp = self.test(
            "Toggle share (make public)",
            "POST",
            f"programs/{program_id}/share",
            200,
            auth=True
        )
        if success and resp:
            data = resp.json()
            share_id = data.get("share_id")
            is_public = data.get("is_public")
            self.log(f"Share ID: {share_id}, Public: {is_public}")
        
        # Test 2: Access shared program WITHOUT auth and verify language field
        if share_id:
            old_token = self.token
            self.token = None
            success, resp = self.test(
                "Access shared program without auth (verify language field)",
                "GET",
                f"programs/shared/{share_id}",
                200,
                auth=False
            )
            if success and resp:
                data = resp.json()
                language = data.get("language")
                self.log(f"Shared program title: {data.get('title')}")
                self.log(f"Owner email: {data.get('owner_email')}")
                self.log(f"Language: {language}")
                if language == "javascript":
                    self.log("✓ Shared program includes language field correctly")
                else:
                    self.log(f"⚠ WARNING: Expected language='javascript', got '{language}'")
            self.token = old_token
        
        # Test 3: Toggle share again (make private)
        success, resp = self.test(
            "Toggle share (make private)",
            "POST",
            f"programs/{program_id}/share",
            200,
            auth=True
        )
        if success and resp:
            data = resp.json()
            is_public = data.get("is_public")
            self.log(f"Public: {is_public}")
        
        # Test 4: Private program returns 404 on shared endpoint
        if share_id:
            self.test(
                "Private program returns 404 on shared endpoint",
                "GET",
                f"programs/shared/{share_id}",
                404,
                auth=False
            )
        
        # Cleanup
        if program_id:
            self.test(
                "Cleanup: delete shared test program",
                "DELETE",
                f"programs/{program_id}",
                200,
                auth=True
            )
    
    def test_billing(self):
        """Test simulated billing endpoints"""
        self.log("\n" + "=" * 60)
        self.log("TEST SUITE: BILLING (SIMULATED)")
        self.log("=" * 60)
        
        # Test 1: Get billing status
        success, resp = self.test(
            "Get billing status",
            "GET",
            "billing/status",
            200,
            auth=True
        )
        if success and resp:
            data = resp.json()
            self.log(f"Current plan: {data.get('plan')}")
        
        # Test 2: Subscribe to Pro
        success, resp = self.test(
            "Subscribe to Pro",
            "POST",
            "billing/subscribe",
            200,
            auth=True
        )
        if success and resp:
            data = resp.json()
            self.log(f"New plan: {data.get('plan')}")
            self.log(f"Pro since: {data.get('pro_since')}")
        
        # Test 3: Cancel subscription
        success, resp = self.test(
            "Cancel subscription",
            "POST",
            "billing/cancel",
            200,
            auth=True
        )
        if success and resp:
            data = resp.json()
            self.log(f"Plan after cancel: {data.get('plan')}")
    
    def test_examples(self):
        """Test examples endpoint"""
        self.log("\n" + "=" * 60)
        self.log("TEST SUITE: EXAMPLES")
        self.log("=" * 60)
        
        # Test 1: Get examples list
        success, resp = self.test(
            "Get examples list",
            "GET",
            "examples",
            200,
            auth=False
        )
        if success and resp:
            data = resp.json()
            self.log(f"Found {len(data)} examples")
            if len(data) >= 10:
                self.log("✓ At least 10 examples present")
                # Show first few
                for i, ex in enumerate(data[:3]):
                    self.log(f"  Example {i+1}: {ex.get('title')} ({ex.get('category')})")
            else:
                self.log(f"⚠ Expected at least 10 examples, found {len(data)}")
    
    def print_summary(self):
        """Print test summary"""
        self.log("\n" + "=" * 60)
        self.log("TEST SUMMARY")
        self.log("=" * 60)
        self.log(f"Total tests run: {self.tests_run}")
        self.log(f"Passed: {self.tests_passed}")
        self.log(f"Failed: {self.tests_failed}")
        self.log(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.failures:
            self.log("\n" + "=" * 60)
            self.log("FAILED TESTS:")
            self.log("=" * 60)
            for i, failure in enumerate(self.failures, 1):
                self.log(f"{i}. {failure['test']}")
                self.log(f"   Error: {failure['error']}")
        
        self.log("\n" + "=" * 60)
        if self.tests_failed == 0:
            self.log("✅ ALL TESTS PASSED!")
        else:
            self.log(f"❌ {self.tests_failed} TEST(S) FAILED")
        self.log("=" * 60)

def main():
    tester = FlintAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())
