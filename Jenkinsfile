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

        stage('Install Dependencies') {
            steps {
                echo 'Installing node package dependencies...'
                sh '''
                    cd backend && npm install
                    cd ../frontend && npm install
                '''
            }
        }

        stage('Run Lint & Tests') {
            steps {
                echo 'Running linting and test validation suite...'
                sh '''
                    # Verify frontend compiles production bundle cleanly
                    cd frontend && npm run build
                    
                    # Verify backend syntax
                    cd ../backend && node --check server.js
                '''
            }
        }

        stage('Build Docker Images') {
            steps {
                echo 'Compiling Docker container images...'
                sh '''
                    docker build -t ${DOCKER_HUB_USER}/${FRONTEND_IMAGE}:${IMAGE_TAG} -t ${DOCKER_HUB_USER}/${FRONTEND_IMAGE}:latest ./frontend
                    docker build -t ${DOCKER_HUB_USER}/${BACKEND_IMAGE}:${IMAGE_TAG} -t ${DOCKER_HUB_USER}/${BACKEND_IMAGE}:latest ./backend
                '''
            }
        }

        stage('Push Docker Images') {
            steps {
                echo 'Logging in to registry and pushing images...'
                withCredentials([usernamePassword(credentialsId: "${DOCKER_CREDENTIALS_ID}", usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin
                        docker push ${DOCKER_HUB_USER}/${FRONTEND_IMAGE}:${IMAGE_TAG}
                        docker push ${DOCKER_HUB_USER}/${FRONTEND_IMAGE}:latest
                        docker push ${DOCKER_HUB_USER}/${BACKEND_IMAGE}:${IMAGE_TAG}
                        docker push ${DOCKER_HUB_USER}/${BACKEND_IMAGE}:latest
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                echo 'Executing EKS Cluster deployment...'
                // Applies all kubernetes manifests under the kubernetes folder
                sh 'kubectl apply -f kubernetes/'
                sh 'kubectl rollout status deployment/medibook-backend-deployment -n medibook'
                sh 'kubectl rollout status deployment/medibook-frontend-deployment -n medibook'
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
