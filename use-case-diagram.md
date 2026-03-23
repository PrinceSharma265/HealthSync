# HealthSync UML Use Case Diagram

## Simple Use Case Diagram

```mermaid
graph TB
    %% Actors
    Patient[👤 Patient]
    Doctor[👨‍⚕️ Doctor]
    
    %% Core Use Cases
    UC1[Register Account]
    UC2[Login]
    UC3[Book Appointment]
    UC4[View Appointments]
    UC5[Chat with Doctor]
    UC6[Manage Profile]
    UC7[View Patient Records]
    UC8[Manage Appointments]
    
    %% Patient connections
    Patient --> UC1
    Patient --> UC2
    Patient --> UC3
    Patient --> UC4
    Patient --> UC5
    Patient --> UC6
    
    %% Doctor connections
    Doctor --> UC1
    Doctor --> UC2
    Doctor --> UC5
    Doctor --> UC6
    Doctor --> UC7
    Doctor --> UC8
    
    %% Include relationships
    UC2 -.->|includes| UC1
    UC3 -.->|includes| UC2
    UC4 -.->|includes| UC2
    UC5 -.->|includes| UC2
    UC6 -.->|includes| UC2
    UC7 -.->|includes| UC2
    UC8 -.->|includes| UC2
    
    %% Styling
    classDef actor fill:#4caf50,stroke:#2e7d32,stroke-width:3px,color:#fff
    classDef usecase fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    
    class Patient,Doctor actor
    class UC1,UC2,UC3,UC4,UC5,UC6,UC7,UC8 usecase
```

## Core Use Cases

| Use Case | Description |
|----------|-------------|
| **Register Account** | Create new patient or doctor account |
| **Login** | Authenticate user with email and password |
| **Book Appointment** | Patient schedules appointment with doctor |
| **View Appointments** | Patient views their scheduled appointments |
| **Chat with Doctor** | Real-time messaging during online appointments |
| **Manage Profile** | Update personal/professional information |
| **View Patient Records** | Doctor accesses patient medical history |
| **Manage Appointments** | Doctor handles appointment requests and schedule |

## Actors
- **Patient**: Healthcare service seeker
- **Doctor**: Healthcare provider
