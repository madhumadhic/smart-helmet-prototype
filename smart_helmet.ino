#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "http://YOUR_COMPUTER_IP:5000/api/accidents";

Adafruit_MPU6050 mpu;
String helmetId = "Helmet-01";
String riderName = "Demo Rider";
float impactThreshold = 15.0;

void setup() {
  Serial.begin(115200);
  Wire.begin();

  if (!mpu.begin()) {
    Serial.println("MPU6050 not found");
    while (1) delay(10);
  }

  Serial.println("MPU6050 connected");

  WiFi.begin(ssid, password);
  Serial.print("Connecting WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi connected");
  Serial.println(WiFi.localIP());
}

void loop() {
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);

  float totalImpact = abs(a.acceleration.x) + abs(a.acceleration.y) + abs(a.acceleration.z);

  Serial.print("Impact Value: ");
  Serial.println(totalImpact);

  if (totalImpact > impactThreshold) {
    Serial.println("Accident detected");
    sendAccident(totalImpact);
    delay(5000);
  }

  delay(500);
}

void sendAccident(float impactValue) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    String payload = "{";
    payload += "\"helmetId\":\"" + helmetId + "\",";
    payload += "\"riderName\":\"" + riderName + "\",";
    payload += "\"impactValue\":" + String(impactValue, 2) + ",";
    payload += "\"latitude\":10.7905,";
    payload += "\"longitude\":78.7047,";
    payload += "\"locationName\":\"Trichy, Tamil Nadu\",";
    payload += "\"status\":\"Emergency\",";
    payload += "\"emergencySent\":true";
    payload += "}";

    int responseCode = http.POST(payload);
    Serial.print("Response code: ");
    Serial.println(responseCode);

    http.end();
  } else {
    Serial.println("WiFi disconnected");
  }
}
