// Obstacle-avoiding robot car — Arduino Uno + L298N (or TB6612FNG) + HC-SR04.  Video: https://pdftoolsindia.com
// Test first with the wheels lifted off the table. Wiring: see the video (pins are the constants below).
const int TRIG=2, ECHO=3;
const int ENA=5, IN1=7, IN2=8;
const int ENB=6, IN3=9, IN4=10;

void setup() {
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(ENA, OUTPUT); pinMode(ENB, OUTPUT);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
}

long distanceCm() {            // ultrasonic "eyes"
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 30000);
  if (us == 0) return 400;     // no echo = nothing close
  return us * 0.034 / 2;       // sound 0.034 cm per microsecond, there and back
}

void drive(int left, int right) {   // -255 .. 255
  digitalWrite(IN1, left > 0);  digitalWrite(IN2, left < 0);
  digitalWrite(IN3, right > 0); digitalWrite(IN4, right < 0);
  analogWrite(ENA, abs(left));  analogWrite(ENB, abs(right));
}

void loop() {
  if (distanceCm() > 20) {
    drive(200, 200);                       // forward
  } else {
    drive(0, 0);      delay(200);          // stop
    drive(-180, -180); delay(400);         // back up
    drive(180, -180);  delay(450);         // turn
  }
  delay(60);
}
