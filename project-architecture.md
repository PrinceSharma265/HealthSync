# HealthSync Project Architecture

## System Overview Mermaid Diagram

```mermaid
graph TB
    %% User Interface Layer
    subgraph "Frontend Layer"
        A[index.html - Landing Page]
        B[login.html - Authentication]
        C[signup.html - User Registration]
        D[patient.html - Patient Dashboard]
        E[doctor.html - Doctor Dashboard]
        F[book-appointment.html - Appointment Booking]
        G[patient-account.html - Patient Profile]
        H[doctor-profile.html - Doctor Profile]
        I[chat.html - Messaging System]
        J[add-records.html - Medical Records]
        K[doctor-patient-records.html - Doctor Records View]
    end

    %% Client-side JavaScript
    subgraph "Client-side Logic"
        L[script.js - Main Scripts]
        M[login.js - Authentication Logic]
        N[signup.js - Registration Logic]
        O[patient.js - Patient Functions]
        P[doctor.js - Doctor Functions]
        Q[book-appointment.js - Booking Logic]
        R[chat.js - Messaging Logic]
        S[animations.js - UI Animations]
    end

    %% Backend Server
    subgraph "Backend Server (Node.js/Express)"
        T[server/index.js - Main Server]
        U[server/mock-server.js - Mock Data]
        V[server/update-database.js - DB Updates]
        W[server/update-schema.js - Schema Updates]
    end

    %% Database Layer
    subgraph "Database Layer (MySQL)"
        X[(users - User Accounts)]
        Y[(doctors - Doctor Profiles)]
        Z[(appointments - Appointment Data)]
        AA[(chat_messages - Messaging)]
    end

    %% File Storage
    subgraph "File Storage"
        BB[uploads/ - Profile Pictures]
    end

    %% User Flows
    A --> B
    A --> C
    B --> D
    B --> E
    C --> D
    C --> E
    D --> F
    D --> G
    D --> I
    E --> H
    E --> K
    E --> I
    F --> Z
    I --> AA
    J --> BB

    %% API Connections
    L --> T
    M --> T
    N --> T
    O --> T
    P --> T
    Q --> T
    R --> T

    %% Server to Database
    T --> X
    T --> Y
    T --> Z
    T --> AA
    T --> BB

    %% Database Relationships
    X --> Y
    X --> Z
    Z --> AA

    %% Styling
    classDef frontend fill:#e1f5fe
    classDef backend fill:#f3e5f5
    classDef database fill:#e8f5e8
    classDef storage fill:#fff3e0

    class A,B,C,D,E,F,G,H,I,J,K frontend
    class L,M,N,O,P,Q,R,S frontend
    class T,U,V,W backend
    class X,Y,Z,AA database
    class BB storage
```

## User Journey Flow Diagram

```mermaid
flowchart TD
    Start([User Visits HealthSync]) --> Landing{Landing Page}
    
    Landing --> |New User| Signup[Sign Up]
    Landing --> |Existing User| Login[Login]
    Landing --> |Browse| Services[View Services]
    
    Signup --> Role{Select Role}
    Role --> |Patient| PatientSignup[Patient Registration]
    Role --> |Doctor| DoctorSignup[Doctor Registration]
    
    PatientSignup --> PatientDashboard[Patient Dashboard]
    DoctorSignup --> DoctorDashboard[Doctor Dashboard]
    
    Login --> Auth{Authentication}
    Auth --> |Patient| PatientDashboard
    Auth --> |Doctor| DoctorDashboard
    Auth --> |Invalid| LoginError[Login Error]
    
    PatientDashboard --> BookAppt[Book Appointment]
    PatientDashboard --> ViewAppts[View Appointments]
    PatientDashboard --> UpdateProfile[Update Profile]
    PatientDashboard --> Chat[Chat with Doctor]
    
    DoctorDashboard --> ViewRequests[View Appointment Requests]
    DoctorDashboard --> UpdateProfile
    DoctorDashboard --> Chat
    DoctorDashboard --> ViewRecords[View Patient Records]
    
    BookAppt --> SelectDoctor[Select Doctor]
    SelectDoctor --> SelectTime[Select Time Slot]
    SelectTime --> ConfirmAppt[Confirm Appointment]
    ConfirmAppt --> AppointmentCreated[Appointment Created]
    
    ViewAppts --> Reschedule[Reschedule]
    ViewAppts --> Cancel[Cancel]
    
    Chat --> OnlineAppt{Online Appointment?}
    OnlineAppt --> |Yes| SendMessage[Send Message]
    OnlineAppt --> |No| ChatUnavailable[Chat Unavailable]
    
    SendMessage --> MessageHistory[View Message History]
    
    %% Styling
    classDef startEnd fill:#4caf50,color:#fff
    classDef process fill:#2196f3,color:#fff
    classDef decision fill:#ff9800,color:#fff
    classDef error fill:#f44336,color:#fff
    
    class Start,AppointmentCreated,MessageHistory startEnd
    class Signup,Login,PatientSignup,DoctorSignup,BookAppt,ViewAppts,UpdateProfile,Chat,ViewRequests,ViewRecords,SelectDoctor,SelectTime,ConfirmAppt,Reschedule,Cancel,SendMessage process
    class Landing,Role,Auth,OnlineAppt decision
    class LoginError,ChatUnavailable error
```

## Database Schema Diagram

```mermaid
erDiagram
    USERS {
        int id PK
        varchar email UK
        varchar password_hash
        varchar first_name
        varchar last_name
        varchar phone
        enum gender
        int age
        varchar role
        timestamp created_at
    }
    
    DOCTORS {
        int id PK
        int user_id FK
        varchar name
        varchar phone
        varchar address
        varchar specialization
        varchar qualifications
        varchar education
        varchar profile_picture
        timestamp created_at
    }
    
    APPOINTMENTS {
        int id PK
        int user_id FK
        int doctor_user_id FK
        varchar doctor
        date date
        time time
        varchar reason
        enum appointment_type
        timestamp created_at
    }
    
    CHAT_MESSAGES {
        int id PK
        int appointment_id FK
        int sender_id FK
        enum sender_type
        text message
        enum message_type
        varchar file_path
        boolean is_read
        timestamp created_at
    }
    
    USERS ||--o{ DOCTORS : "has profile"
    USERS ||--o{ APPOINTMENTS : "books"
    USERS ||--o{ CHAT_MESSAGES : "sends"
    APPOINTMENTS ||--o{ CHAT_MESSAGES : "contains"
```

## API Endpoints Architecture

```mermaid
graph LR
    subgraph "Client Applications"
        A[Patient Portal]
        B[Doctor Portal]
        C[Landing Page]
    end
    
    subgraph "API Endpoints"
        D[POST /api/signup]
        E[POST /api/login]
        F[GET /api/doctors]
        G[POST /api/appointments/book]
        H[GET /api/appointments]
        I[PUT /api/appointments/:id/reschedule]
        J[DELETE /api/appointments/:id]
        K[POST /api/chat/messages]
        L[GET /api/chat/messages/:id]
        M[PUT /api/patient/:id/update]
        N[PUT /api/doctor/:id/update]
        O[GET /api/doctor/:id/schedule]
    end
    
    subgraph "Server Logic"
        P[Authentication Middleware]
        Q[Validation Middleware]
        R[File Upload Handler]
        S[Database Connection Pool]
    end
    
    subgraph "External Services"
        T[MySQL Database]
        U[File System Storage]
    end
    
    A --> D
    A --> E
    A --> F
    A --> G
    A --> H
    A --> I
    A --> J
    A --> K
    A --> L
    A --> M
    
    B --> E
    B --> H
    B --> K
    B --> L
    B --> N
    B --> O
    
    C --> D
    C --> E
    
    D --> P
    E --> P
    G --> Q
    K --> Q
    M --> Q
    N --> Q
    N --> R
    
    P --> S
    Q --> S
    R --> S
    
    S --> T
    R --> U
    
    %% Styling
    classDef client fill:#e3f2fd
    classDef api fill:#f1f8e9
    classDef server fill:#fff3e0
    classDef external fill:#fce4ec
    
    class A,B,C client
    class D,E,F,G,H,I,J,K,L,M,N,O api
    class P,Q,R,S server
    class T,U external
```

## Technology Stack Overview

```mermaid
graph TB
    subgraph "Frontend Technologies"
        A[HTML5]
        B[CSS3 with Animations]
        C[Vanilla JavaScript]
        D[Font Awesome Icons]
        E[Google Fonts - Inter]
    end
    
    subgraph "Backend Technologies"
        F[Node.js]
        G[Express.js]
        H[CORS Middleware]
        I[Bcryptjs - Password Hashing]
        J[Multer - File Uploads]
        K[Express-validator - Input Validation]
    end
    
    subgraph "Database & Storage"
        L[MySQL Database]
        M[File System Storage]
        N[Connection Pooling]
    end
    
    subgraph "Development Tools"
        O[Dotenv - Environment Variables]
        P[ES6 Modules]
        Q[Package.json - Dependencies]
    end
    
    A --> F
    B --> F
    C --> F
    D --> F
    E --> F
    
    F --> G
    G --> H
    G --> I
    G --> J
    G --> K
    
    G --> L
    J --> M
    L --> N
    
    F --> O
    F --> P
    F --> Q
    
    %% Styling
    classDef frontend fill:#e8f5e8
    classDef backend fill:#e3f2fd
    classDef database fill:#fff3e0
    classDef tools fill:#f3e5f5
    
    class A,B,C,D,E frontend
    class F,G,H,I,J,K backend
    class L,M,N database
    class O,P,Q tools
```

## Key Features Implemented

1. **User Authentication & Authorization**
   - Patient and Doctor role-based access
   - Secure password hashing with bcryptjs
   - Session management

2. **Appointment Management**
   - Book appointments with available doctors
   - View appointment schedules
   - Reschedule and cancel appointments
   - Time slot availability checking

3. **Real-time Messaging**
   - Chat system for online appointments
   - Message history and read status
   - File sharing capabilities

4. **Profile Management**
   - Patient account updates
   - Doctor profile management
   - Profile picture uploads

5. **Medical Records**
   - Add and view medical records
   - Doctor access to patient records

6. **Responsive Design**
   - Mobile-friendly interface
   - Modern UI with animations
   - Cross-browser compatibility

This architecture provides a comprehensive healthcare management platform with separate interfaces for patients and doctors, secure data handling, and real-time communication capabilities.


