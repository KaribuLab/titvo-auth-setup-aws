# Titvo Auth Setup

Este repositorio contiene la implementación de un sistema de autenticación basado en API Keys para servicios de Titvo. Proporciona una base para configurar y gestionar la autenticación en proyectos que utilizan AWS Lambda con API Gateway.

## Características

- Gestión de API Keys para autenticación
- Configuración automática de autenticación
- Integración con servicios de AWS
- Compatible con NestJS

## Requisitos

- [NVM](https://github.com/nvm-sh/nvm)
- [Task](https://taskfile.dev/installation/)
- [Terraform](https://developer.hashicorp.com/terraform/install?product_intent=terraform)
- [Terragrunt](https://terragrunt.gruntwork.io/docs/getting-started/install/)

> [!IMPORTANT]
> En windows se **DEBE** usar [Windows Subsystem for Linux 2 (WSL2)](https://learn.microsoft.com/es-es/windows/wsl/install)

## Estructura del Proyecto

```shell
.
├── auth                 # Módulo de autenticación
│   ├── src              # Código fuente del servicio de autenticación
│   │   ├── app          # Lógica de aplicación
│   │   └── core         # Entidades y repositorios
├── aws                  # Recursos de AWS
│   ├── cloudwatch       # Configuración de CloudWatch
│   ├── lambda           # Configuración de Lambda
│   └── parameter        # Parámetros de AWS
├── setup                # Scripts de configuración inicial
├── shared               # Código compartido entre módulos
├── src                  # Código fuente principal
├── .vscode              # Configuración de VS Code
├── package.json         # Dependencias del proyecto
├── serverless.hcl       # Configuración de Serverless
├── root.hcl             # Root de Terragrunt para AWS
├── tsconfig.json        # Configuración de TypeScript
└── ministack.hcl        # Root de Terragrunt para MiniStack (desarrollo local)
```

## Configuración de Autenticación

Para configurar la autenticación, se puede utilizar el endpoint disponible que se muestra en el archivo `auth.http`:

```http
POST /auth/setup
Content-Type: application/json
X-API-Key: {{apiKey}}

{
  "source": "cli",
  "args": {
    "user_id": "{{user_id}}"
  }
}
```

## Desarrollo Local

Para el desarrollo local se usa MiniStack desde el ambiente
[titvo-dev](https://github.com/KaribuLab/titvo-dev). El servicio `auth-setup` de su
`docker-compose.yaml` espera la infraestructura base, compila con `npm run dev` (turbowatch) y
despliega con Terragrunt usando el root `ministack.hcl` y el stage `local`
(`tvo-auth-setup-lambda-local`). Cada cambio en `src/` vuelve a compilar y desplegar.

```bash
AWS_STAGE=local TG_ROOT_FILE=ministack.hcl terragrunt run --all --working-dir aws apply
```

Pruebas unitarias: `npm test` (Vitest).

## Tecnologías

- NestJS para la implementación del servicio
- AWS Lambda como entorno de ejecución
- DynamoDB para almacenamiento de datos
- API Gateway para exposición del servicio

## Despliegue

El despliegue a producción lo hace GitHub Actions (`.github/workflows/deploy-to-aws.yml`) en cada push
a `main`: corre tests y build, se autentica por OIDC con el secreto de organización
`AWS_TITVO_LAMBDA_ROLE_TO_ASSUME` (no usa access keys) y despliega en `us-east-2` con
`AWS_STAGE=prod`. `AWS_TITVO_ACCOUNT_ID` define el bucket de state
`tvo-auth-setup-us-east-2-<cuenta>`.

Opcionalmente se puede crear un archivo `common_tags.json` con las etiquetas de los recursos:

```json
{
  "Project": "Titvo Security Scan",
  "Customer": "Titvo",
  "Team": "Area Creacion"
}
```

Despliegue manual equivalente (con credenciales del rol en la sesión):

```bash
npm ci && npm run build
AWS_REGION=us-east-2 AWS_STAGE=prod AWS_ACCOUNT_ID=<cuenta> terragrunt run --all --working-dir aws apply
```

> [!IMPORTANT]
> El state de producción vive en `tvo-auth-setup-us-east-2-<cuenta>`. Sin `AWS_ACCOUNT_ID`,
> Terragrunt usaría un bucket distinto y vacío, e intentaría crear de nuevo todos los recursos.

## Licencia

Este proyecto está licenciado bajo [Apache License 2.0](LICENSE).

## Despliegue a staging

El workflow `.github/workflows/deploy-to-staging.yml` despliega el componente en el ambiente staging
cuando hay un push a la rama `staging` (o a mano con `workflow_dispatch`). Es una copia de
`deploy-to-aws.yml` (producción, `main`); sólo cambian:

- `AWS_REGION=us-east-1` (producción: `us-east-2`).
- `AWS_STAGE=staging`: los recursos quedan como `*-staging` y leen `/tvo/security-scan/staging/infra/...`.

Usa los mismos secretos de organización que producción: `AWS_TITVO_LAMBDA_ROLE_TO_ASSUME` (rol OIDC) y
`AWS_TITVO_ACCOUNT_ID`. Requiere que la infraestructura base de staging ya esté desplegada.

