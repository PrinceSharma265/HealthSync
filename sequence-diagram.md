# HealthSync UML Sequence Diagram

## Simple Appointment Booking Flow

```mermaid
sequenceDiagram
    participant P as Patient
    participant UI as Frontend
    participant API as Backend
    participant DB as Database

    P->>UI: Login
    UI->>API: POST /api/login
    API->>DB: Check credentials
    DB-->>API: User data
    API-->>UI: Success
    UI-->>P: Dashboard

    P->>UI: Book appointmentctors
    API->>DB: Get doctors
    DB-->>API: Doctors list
    API-->>UI: Send data
    UI-->>P: Show doctors

    P->>UI: Select doctor & time
    UI->>API: POST /api/appointments/book
    API->>DB: Save appointment
    DB-->>API: Confirmed
    API-->>UI: Success
    UI-->>P: Appointment booked
```

## Simple Chat Flow

```mermaid
sequenceDiagram
    participant P as Patient
    participant UI as Frontend
    participant API as Backend
    participant DB as Database
    participant D as Doctor

    P->>UI: Send message
    UI->>API: POST /api/chat/messages
    API->>DB: Save message
    DB-->>API: Stored
    API-->>UI: Sent
    UI-->>P: Message sent

    D->>UI: Check messages
    UI->>API: GET /api/chat/messages
    API->>DB: Get messages
    DB-->>API: Messages
    API-->>UI: Send messages
    UI-->>D: Show messages
```
