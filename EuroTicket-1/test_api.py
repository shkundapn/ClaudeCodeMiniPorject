import requests

# 1. Replace with the API's actual testing/authentication endpoint
url = "https://pdp-api.plk-sa.pl/api/v1/disruptions"

# 2. Replace with your actual API key
api_key = "sOnIsRH7j7m4JgwGbUHl2U7raKXakHL-WHXML28Djl2y1PjhCdVps6gx6FIgUfd6IeuB-CDTwUnZojQu778-VA"

# 3. Set up the headers (Bearer token is the most common format)
headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json"
}

try:
    response = requests.get(url, headers=headers , params={
        "dateFrom": "",
        "dateTo": "",
        "stations": "",
        "carriersInclude": "",
        "carriersExclude": "",
        "dictionaries": "true"
        })

    # Check if the request was successful
    if response.status_code == 200:
        print("Success! Your API key is working.")
        print("Response:", response.json())
    elif response.status_code == 401 or response.status_code == 403:
        print(f"Authentication Failed (Status {response.status_code}). Check your API key.")
    else:
        print(f"Error {response.status_code}: {response.text}")

except Exception as e:
    print(f"An error occurred: {e}")
