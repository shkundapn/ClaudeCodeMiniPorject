from locust import HttpUser, task, between

class WebsiteUser(HttpUser):
    # Wait between 1 and 5 seconds between tasks (simulates real human browsing)
    wait_time = between(1, 5)

    @task
    def load_main_page(self):
        self.client.get("/")

    @task
    def load_map(self):
        # Replace this with your actual route for the train map
        self.client.get("/map")
