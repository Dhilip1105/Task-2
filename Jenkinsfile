
pipeline {
    agent any

    environment {
        IMAGE_NAME = 'shopkart-jenkins'
        CONTAINER_NAME = 'shopkart-container'
        APP_PORT = '3001'
    }

    options {
        skipDefaultCheckout()
        disableConcurrentBuilds()
        timestamps()
    }

    triggers {
        pollSCM('H/2 * * * *')
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Downloading source code...'
                checkout scm
            }
        }

        stage('Build') {
            steps {
                echo 'Building ShopKart Docker image...'

                bat 'docker build -t %IMAGE_NAME%:%BUILD_NUMBER% .'
            }
        }

        stage('Test') {
            steps {
                echo 'Running 12 automated test cases...'

                bat '''
                    call npm ci
                    if errorlevel 1 exit /b 1

                    call npm test
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deploying ShopKart application...'

                bat '''
                    docker inspect %CONTAINER_NAME% >nul 2>&1

                    if not errorlevel 1 (
                        docker rm -f %CONTAINER_NAME%
                        if errorlevel 1 exit /b 1
                    )

                    docker run -d --restart unless-stopped -p 127.0.0.1:%APP_PORT%:3000 --name %CONTAINER_NAME% %IMAGE_NAME%:%BUILD_NUMBER%
                '''
            }
        }

        stage('Health Check') {
            steps {
                powershell '''
                    for ($i = 0; $i -lt 15; $i++) {
                        try {
                            $response = Invoke-RestMethod `
                                "http://localhost:3001/health" `
                                -TimeoutSec 3

                            if ($response.status -eq "healthy") {
                                Write-Host "ShopKart is healthy!"
                                exit 0
                            }
                        }
                        catch {
                            Write-Host "Waiting for application..."
                        }

                        Start-Sleep -Seconds 2
                    }

                    docker logs shopkart-container
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'ShopKart CI/CD Pipeline Successful!'
            echo 'Application: http://localhost:3001'
        }

        failure {
            echo 'Pipeline Failed. Check Console Output.'
        }

        always {
            echo 'Pipeline Execution Completed.'
        }
    }
}
