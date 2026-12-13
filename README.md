# DevOps Internship – Task 2

## Create a Simple Jenkins Pipeline for CI/CD



**Intern Name:** Dhilip C
**Organization:** Elevate Labs
**Domain:** DevOps
**Task:** 02
**Date:** 13 December 2026

## Objective

To create a basic Jenkins CI/CD pipeline that automates the process of building, testing and deploying a web application using Jenkins and Docker.

## Tools Used

- Jenkins
- Docker Desktop
- Git and GitHub
- GitHub CLI
- Node.js and Express.js
- Visual Studio Code
- PowerShell

## Sample Application

ShopKart is a mini e-commerce application developed using HTML, CSS, JavaScript and Node.js to demonstrate Jenkins CI/CD automation.

Application features include:

- Product listing
- Product search and category filtering
- Shopping cart
- Automatic price calculation
- Stock management
- Demo order confirmation
- Order history
- REST APIs
- Application health check

## Steps Performed

1. Developed the ShopKart sample application.
2. Created 12 automated test cases using the Node.js testing framework.
3. Created a Dockerfile to containerize the application.
4. Built and verified the Docker image locally.
5. Created a GitHub repository using GitHub CLI.
6. Created a declarative Jenkinsfile.
7. Configured Jenkins Pipeline using Git SCM.
8. Configured automatic triggering using SCM polling.
9. Automated Docker image building and application testing.
10. Automated existing container replacement and deployment.
11. Verified application health after deployment.
12. Tested automatic pipeline execution by pushing code changes to GitHub.

## CI/CD Architecture

```mermaid
flowchart TD
    A[Developer Changes Code] --> B[Push to GitHub]
    B --> C[Jenkins SCM Polling]
    C --> D[Checkout Source Code]
    D --> E[Build Docker Image]
    E --> F[Run Automated Tests]
    F --> G{Tests Passed?}
    G -->|Yes| H[Replace Existing Container]
    G -->|No| I[Stop Pipeline]
    H --> J[Deploy Updated Container]
    J --> K[Application Health Check]
    K --> L[Updated ShopKart Application]
```

## Jenkins Pipeline Stages

| Stage        | Description                                             |
| ------------ | ------------------------------------------------------- |
| Checkout     | Retrieves source code from GitHub                       |
| Build        | Builds the Docker image                                 |
| Test         | Executes 12 automated test cases                        |
| Deploy       | Removes the old container and deploys the updated image |
| Health Check | Verifies application availability                       |

## Automatic Pipeline Trigger

The Jenkinsfile uses SCM polling:

```groovy
triggers {
    pollSCM('H/2 * * * *')
}
```

Jenkins checks the GitHub repository approximately every two minutes and automatically triggers the pipeline when source code changes are detected.

## Jenkins Configuration

| Configuration   | Value                                          |
| --------------- | ---------------------------------------------- |
| Pipeline Name   | ShopKart-CI-CD                                 |
| Pipeline Type   | Declarative Pipeline                           |
| Definition      | Pipeline script from SCM                       |
| SCM             | Git                                            |
| Branch          | main                                           |
| Script Path     | Jenkinsfile                                    |
| Trigger         | SCM Polling                                    |
| Jenkins URL     | [http://localhost:8080](http://localhost:8080) |
| Application URL | [http://localhost:3001](http://localhost:3001) |

## Run the Application Locally

```powershell
npm install
$env:PORT = "3001"
npm start
```

## Run Automated Tests

```bash
npm test
```

Test execution results:

- Total tests: 12
- Passed: 12
- Failed: 0

## Docker Configuration

Build the Docker image:

```bash
docker build -t shopkart-jenkins:1.0 .
```

Run the application manually, when Jenkins is not managing the container:

```bash
docker run -d -p 127.0.0.1:3001:3000 --name shopkart-container shopkart-jenkins:1.0
```

Jenkins automatically tags Docker images using the Jenkins build number.

Example:

- shopkart-jenkins:1
- shopkart-jenkins:2
- shopkart-jenkins:3

## Application Health Check

Endpoint:

```text
http://localhost:3001/health
```

Expected response:

```json
{
    "status": "healthy"
}
```

## Task 1 vs Task 2

| Task 1                       | Task 2                        |
| ---------------------------- | ----------------------------- |
| GitHub Actions               | Jenkins                       |
| YAML workflow                | Groovy-based Jenkinsfile      |
| Docker Hub image publishing  | Local Docker image deployment |
| GitHub push trigger          | SCM polling                   |
| PowerShell deployment script | Jenkins deployment stage      |
| CineBook application         | ShopKart application          |

## Why Jenkins?

Jenkins provides a centralized automation platform for managing the complete CI/CD pipeline.

Unlike Task 1, a separate PowerShell polling script is not required for container replacement because Jenkins directly executes the Docker deployment commands.

Jenkins manages source code checkout, image building, testing, container replacement and application health verification within a single pipeline.

## Challenges Faced and Solutions

| Challenge                             | Solution                                               |
| ------------------------------------- | ------------------------------------------------------ |
| Incorrect Docker build command        | Used the correct image tag flag and build context      |
| Docker port 3001 already allocated    | Identified and stopped the conflicting container       |
| Deployment failure with exit code 125 | Released the occupied port and reran the pipeline      |
| Multiple ShopKart containers          | Allowed Jenkins to manage a single named container     |
| Manual deployment                     | Configured automatic SCM polling and deployment stages |


## Screenshots

### 1. ShopKart Application
![ShopKart](screenshots/homepage.png)

### 2. Automated Test Results
![Automated Tests](screenshots/automated-tests.png)

### 3. Jenkins Pipeline
![Jenkins Pipeline](screenshots/jenkins-pipeline.png)

### 4. Successful Console Output
![Console Output](screenshots/console-output.png)

### 5. Docker Container
![Docker Container](screenshots/docker-container.png)

### 6. Automatic Deployment
![Automatic Deployment](screenshots/auto-deployment.png)



## Learning Outcomes

- Understood Jenkins architecture and CI/CD automation.
- Learned declarative Jenkins pipeline syntax.
- Configured Jenkins Pipeline using Git SCM.
- Implemented automatic SCM polling.
- Automated Docker image building.
- Integrated automated testing with Jenkins.
- Implemented automatic container replacement.
- Learned Docker image versioning.
- Implemented application health checks.
- Gained practical troubleshooting experience.

## Limitations

- Application data is stored in memory.
- Orders and stock changes reset after container replacement.
- Real payment processing is not implemented.
- Jenkins and Docker Desktop must remain running.
- Automatic rollback and zero-downtime deployment are not implemented.

## Task Outcome

Successfully implemented a Jenkins CI/CD pipeline that automatically builds, tests and deploys a containerized Node.js application whenever source code changes are detected in the GitHub repository.

## Repository

GitHub: [https://github.com/Dhilip1105/Task-2](https://github.com/Dhilip1105/Task-2)

---

**Submitted by:** Dhilip C
**Elevate Labs – DevOps Internship | Task 2**
