# HealthSync Data Flow Diagram

## Simple Data Flow Diagram

```mermaid
graph TD
    %% External Entities
    Patient[👤 Patient]
    Doctor[👨‍⚕️ Doctor]
    
    %% Processes
    Login[1.0 Login]
    BookAppt[2.0 Book Appointment]
    Chat[3.0 Chat]
    
    %% Data Stores
    Users[(D1: Users)]
    Appointments[(D2: Appointments)]
    Messages[(D3: Messages)]
    
    %% Flows
    Patient -->|Login| Login
    Doctor -->|Login| Login
    Patient -->|Book| BookAppt
    Patient -->|Message| Chat
    Doctor -->|Reply| Chat
    
    Login -->|Validate| Users
    Users -->|Data| Login
    BookAppt -->|Save| Appointments
    Appointments -->|Data| BookAppt
    Chat -->|Store| Messages
    Messages -->|Data| Chat
    
    Login -->|Success| Patient
    Login -->|Success| Doctor
    BookAppt -->|Confirmed| Patient
    Chat -->|Sent| Patient
    Chat -->|Received| Doctor
    
    %% Styling
    classDef entity fill:#4caf50,stroke:#2e7d32,stroke-width:3px,color:#fff
    classDef process fill:#2196f3,stroke:#1976d2,stroke-width:2px,color:#fff
    classDef datastore fill:#ff9800,stroke:#f57c00,stroke-width:2px,color:#fff
    
    class Patient,Doctor entity
    class Login,BookAppt,Chat process
    class Users,Appointments,Messages datastore
```

## Components

**External Entities:** Patient, Doctor  
**Processes:** Login, Book Appointment, Chat  
**Data Stores:** Users, Appointments, Messages  

## Key Flows
- Login → Validate → Users → Success
- Book → Save → Appointments → Confirmed  
- Message → Store → Messages → Sent/Received
