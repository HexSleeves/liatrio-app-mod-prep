# AI App Modernization Final Exercise

**Parking Garage Management Web API
Overview**
You are tasked with building the initial version of a Parking Garage Management System. Your
client owns a garage and needs a basic Web API to manage parking spots and track cars as
they enter and exit.
You have 1 hour to get as far as you can. Be prepared to discuss your design decisions,
trade-offs, and potential extension opportunities in a follow-up conversation.
You are encouraged to use AI tools to assist with your work. Effective use of these tools is part
of the evaluation, but you should remain in control of the solution and be able to clearly explain
your decisions.
**Project Requirements
Core Features
Your API should support the following:
Garage Layout**
● Manage floors within a garage
● Manage bays (subsections within a floor)
● Define and manage parking spots with unique identifiers
**Parking Spot Management**
● List all parking spots along with their availability status (available or occupied)
● Retrieve only available parking spots
● Update a spot’s status (mark as occupied or available)
**Car Tracking**
● Check a car in by assigning it to an available parking spot
● Check a car out by freeing up the assigned spot
● Track check-in and check-out timestamps

**Minimum Data Fields
Parking Spot**
● Spot ID
● Floor
● Bay
● Spot number
● Status (available or occupied)
**Car**
● License plate number
● Assigned spot ID
● Check-in timestamp
**Stretch Goals (Optional)**
If you complete the core functionality or have remaining time, consider adding:
**Search**
● Look up a car by license plate number
**Spot Types**
● Introduce different parking spot sizes (e.g., compact, standard, oversized)
● Enforce compatibility between car size and spot size
**Rate Calculation**
● Implement basic billing
● Calculate parking fees based on check-in and check-out times (e.g., hourly rate)
**Spot Features**
● Support special spot types such as EV charging stations
● Allow different pricing models for specialized spots
**General Expectations**
● Build a RESTful Web API using JSON for input and output

● No authentication or authorization is required
● Focus on clean code, logical structure, and working functionality
● You may use any programming language or framework (e.g., Python with FastAPI,
Node.js with Express, Java with Spring Boot)
**Post-Exercise Discussion
Be prepared to discuss:**
● Your design decisions and trade-offs
● How your solution could be extended or scaled
● Additional features or improvements you would propose
● Any creative ideas that enhance the system
● Your AI workflow and how you approach the SDLC with an AI-first mindset
**Goal**
Get as far as you can within 1 hour and be ready to explain your thinking, approach, and
decisions during the follow-up conversation.
