# Video: "ஒரு ரோபோவை நாமே உருவாக்குவது எப்படி?" — outline and verified facts (draft for the owner)

Format decided: long YouTube video ≈ 6–7 min, 16:9, Tamil voice, diagram-style animation (labelled parts, moving wires, code on screen), top-left "pdftoolsindia.com" watermark, ends with the website name. Uploaded PRIVATE first.
Not decided yet / not built: the animation scenes, the Tamil narration text, the voice. This file is the fact base; nothing here is published.

## What we build
A small two-wheel **obstacle-avoiding robot car** (Arduino-based). It is the classic first robot: it senses, decides, moves. Everything is explainable step by step.

## Chapters (target time)
1. Hook (0:30) — "robot = sense → think → act" with three everyday examples (lift sensor door, washing machine, robot vacuum).
2. The three parts of every robot (0:45) — sensors (eyes/ears), controller (brain), motors (muscles) + power.
3. Parts list (1:00) — Arduino Uno; chassis with 2 geared DC (TT) motors + wheels + caster; motor driver (L298N module or TB6612FNG); HC-SR04 ultrasonic sensor; SG90 servo (to turn the sensor, optional); battery holder (4×AA) + switch; jumper wires; screws/tape. No prices are shown (they change).
4. How the eyes work (0:45) — HC-SR04: sends 40 kHz ultrasound, times the echo; distance = echo time × speed of sound (about 340 m/s) ÷ 2. Range 2–400 cm, angle about 15°, 5 V, about 15 mA, trigger pulse at least 10 µs, wait at least 60 ms between readings.
5. How the muscles work (0:45) — motor driver = H-bridge, lets a weak Arduino pin switch a strong motor and reverse its direction; PWM controls speed. L298N drops roughly 2 V across itself (wasted as heat); TB6612FNG only about 0.5 V, so it is better for small battery robots. Never power motors from the Arduino 5 V pin; join all grounds.
6. Wiring (1:00) — animated wire-by-wire: battery → driver → motors; Arduino pins → driver inputs (direction + PWM); sensor Trig/Echo → two digital pins; common GND.
7. The brain: the program (1:00) — loop: measure distance; if more than ~20 cm go forward; else stop, reverse a little, turn, measure again. Shown as a flow-chart and ~20 lines of code. Emphasise: test with wheels lifted first.
8. Test and fix (0:30) — wheel spins wrong way → swap the motor wires; robot never stops → check echo pin / ground; weak motors → fresh batteries.
9. How it helps at home (0:45) — honest: this base robot teaches the idea; real home uses come from changing the sensors and the job: (a) a line-following cart that carries light things across a room, (b) a plant-watering system (soil-moisture sensor + small pump; an automatic machine rather than a moving robot), (c) the same "bump/obstacle sensing + decide + move" idea is how robot vacuum cleaners navigate (a DIY one will not match a commercial one). Next upgrades: ESP32 for Wi-Fi/phone control, more sensors.
10. Safety + end (0:30) — batteries: never short-circuit, use the right holder; kids build with an adult; soldering and small parts care. End card: pdftoolsindia.com.

## Sources checked (1 Jan 2027)
- HC-SR04 datasheets/manuals: range 2–400 cm, 15° angle, 5 V, 15 mA, 40 kHz, trigger ≥10 µs, ≥60 ms between triggers; distance = echo time × 340 m/s ÷ 2 (university datasheet copies, SparkFun, Mouser/Soldered).
- Motor drivers: L298N voltage drop about 2 V (BJT), TB6612FNG MOSFET about 0.5 V drop, 1.2 A/channel, 2.5–13.5 V (Robocraze, zbotic.in, Hackaday, Makeblock forum).

## Open points before building (no answer needed yet)
- Narration language level (simple, for students) and exact Tamil terms for the parts.
- Whether to show a real photo of each part (must be our own drawings — no copied photos; all parts are drawn by code).
