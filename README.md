# Certificate Verification System

## Overview

The Certificate Verification System is a full-stack web application developed to verify the authenticity of student certificates using a unique certificate ID. This system helps institutions, recruiters, and organizations quickly validate certificates without manual verification.

The application allows users to register and log in securely. After authentication, users can verify certificate details through a certificate ID. The system checks the backend database and displays the corresponding certificate information if it exists.

This project demonstrates full-stack development by integrating a modern frontend interface with a secure backend and database.

---

## Features

* User Registration (Signup) and Login Authentication
* Certificate verification using unique certificate ID
* QR Code based certificate verification
* Role-based authentication (Admin / User)
* Secure backend validation
* Display of certificate details for valid certificates
* Responsive and user-friendly interface

---

## Tech Stack

### Frontend

* React.js
* Vite
* CSS

### Backend

* Node.js
* Express.js

### Database

* MongoDB

---

## Project Structure

```
certificate-verification-system
│
├── frontend
│   ├── src
│   ├── components
│   └── pages
│
├── backend
│   ├── routes
│   ├── controllers
│   ├── models
│   └── server.js
│
├── Certificate_Data_100_Students.xlsx
└── Users_Data.xlsx
```

---

## How the System Works

1. A user first registers and logs into the system.
2. After authentication, the user can enter a certificate ID or scan a QR code.
3. The backend verifies the certificate details from the database.
4. If the certificate exists, the system displays the certificate information.
5. If the certificate does not exist, an error message is displayed.

---

## Installation and Setup

### Clone the Repository

```
git clone https://github.com/your-username/certificate-verification-system.git
```

### Navigate to the Project Folder

```
cd certificate-verification-system
```

### Install Frontend Dependencies

```
cd frontend
npm install
```

### Run Frontend

```
npm run dev
```

### Run Backend

Open another terminal:

```
cd backend
npm install
node server.js
```

---

## Future Improvements

* Improve UI/UX design for better user experience
* Add advanced search and filtering options
* Enhance security and validation mechanisms

---

## Author

Dharani
Final Year Student | Aspiring Software Developer
