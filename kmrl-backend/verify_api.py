import sys

import requests


def main() -> int:
    url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000/"
    response = requests.get(url, timeout=10)
    print(response.status_code)
    print(response.text[:500])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
