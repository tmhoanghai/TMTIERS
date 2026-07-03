import os
import sys
import json

def check_login():
    try:
        # Read the password from stdin to avoid it appearing in process lists
        input_data = sys.stdin.read()
        if not input_data:
            print(json.dumps({"success": False, "message": "No input provided"}))
            return

        data = json.loads(input_data)
        password = data.get("password")
        
        # Get the secret password from environment variable
        # This is hidden on the server
        admin_password = os.environ.get("ADMIN_PASSWORD", "TMOWER123")

        if password == admin_password:
            print(json.dumps({"success": True}))
        else:
            print(json.dumps({"success": False, "message": "Sai mật khẩu"}))
            
    except Exception as e:
        print(json.dumps({"success": False, "message": str(e)}))

if __name__ == "__main__":
    check_login()
