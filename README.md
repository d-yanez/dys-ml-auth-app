# dys-ml-auth-app

Microservicio para autenticación y obtención de tokens de Mercado Libre de forma dinámica, usando `clientId` como identificador de aplicación.

## 📄 Descripción

- **GET** `/redirect/auth/:clientId?code=…`  
  Intercambia el `code` que Mercado Libre retorna tras la autorización por un `access_token` y `refresh_token`, y los guarda en MongoDB junto con el propio `code_tg`.

- **POST** `/auth/token/:clientId`  
  Usa el `code_tg` previamente guardado (grant_type `client_credentials`) para obtener un nuevo `access_token` y lo actualiza en la base de datos.

- **GET** `/ml/:clientId/items/:itemId`
  Obtiene el detalle de un ítem desde Mercado Libre. Si Mercado Libre responde con un error HTTP (400-599), se devuelve ese mismo estado con un cuerpo seguro `{ error: "ml_upstream_error", status, message }`. Si no hay respuesta (red o timeout), responde `500` con `{ error }`.

## 📂 Estructura del proyecto

dys-ml-auth-app/
├── src/
│ ├── domain/…
│ ├── useCases/
│ │ ├── GetRedirectAuthUseCase.js
│ │ └── GetTokenUseCase.js
│ ├── infrastructure/
│ │ ├── config/db.js
│ │ ├── controllers/MeliController.js
│ │ ├── models/Param.js
│ │ ├── repositories/ParamRepository.js
│ │ └── routes/authRoutes.js
│ └── app.js
├── .env.example
├── Dockerfile
├── cloudbuild.yaml
├── package.json
└── README.md



## 🌱 Variables de entorno

Copia `.env.example` a `.env` y define:

```dotenv
API_KEY=<tu_api_key_para_validar_peticiones>
MONGO_URI=<cadena_de_conexión_a_MongoDB_atlas>
PORT=8080

git clone https://github.com/d-yanez/dys-cf-api-ml-auth.git dys-ml-auth-app
cd dys-ml-auth-app


npm install

npm run dev


curl "http://localhost:8080/redirect/auth/526514508554731?code=TU_CODE" \
  -H "api-key: tu_api_key"

curl -X POST "http://localhost:8080/auth/token/526514508554731" \
  -H "api-key: tu_api_key"  

