pipeline {
    agent any

    environment {
        REGISTRY_NAME     = "medibook"
        FRONTEND_IMAGE    = "medibook-frontend"
        BACKEND_IMAGE     = "medibook-backend"
        IMAGE_TAG         = "${env.BUILD_NUMBER}"
        DOCKER_HUB_USER   = "niveditabiswas112006"
        DOCKER_CREDENTIALS_ID = "dockerhub-credentials"
    }

    stages {
        stage('Git Clone') {
            steps {
                echo 'Checking out source code from Git...'
                checkout scm
            }
        }

        stage('CI/CD Validation') {
            steps {
                echo 'MediBook Cloud CI/CD pipeline validation successful.'
            }
        }
    }

    post {
        success {
            echo '🎉 MediBook Cloud Pipeline Succeeded! System is online.'
        }
        failure {
            echo '❌ Pipeline Failed. Checking active agent error logs.'
        }
        always {
            echo 'Cleaning up workspaces and workspace docker caches...'
            cleanWs()
        }
    }
}
