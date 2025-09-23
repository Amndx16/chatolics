# Trend Lens

## ¿Qué es Trend Lens?

**Trend Lens** es una plataforma web de trading que combina:

- **Inteligencia Artificial (TensorFlow.js)** para predecir tendencias bursátiles.
- **Yahoo Finance API** para obtener históricos (365 días) y precios en tiempo real.
- **Open Payments (Interledger API)** para fondear y liquidar órdenes de compra/venta de manera rápida, segura e interoperable.
- **TailwindCSS** para un diseño moderno, responsivo y limpio.

Con Trend Lens el usuario puede:
1. Crear su cuenta y conectar su **wallet Open Payments**.
2. Buscar un **ticker** de acción/token.
3. Visualizar **365 días de históricos**.
4. Recibir una **predicción y recomendación (comprar/vender/mantener)**.
5. Consultar el **precio en tiempo real**.
6. Ejecutar **órdenes de compra/venta**, con cargo directo a su wallet.
7. Gestionar su **portafolio** con posiciones, historial y rendimiento.

---

## Requirements
- MySQL 8.3.0 (check with: SELECT VERSION();)
- Node.js 16.14.2 (check with: node -v)

## Setup Steps
1. Download & unzip: Database (4MB22023630829BD), Backend (4MB22023630829BE), Frontend (4MB22023630829FE).
2. Database: open MySQL console, copy & paste the SQL script from 4MB22023630829BD, keep the console open while running the app.
3. Backend: go to folder 4MB22023630829BE, run npm install, then run node ./Aplicacion.js.
4. Frontend: go to folder 4MB22023630829FE, run npm install, then run npm start.
5. Access the app at http://localhost:5500/ in your browser.

## Quick Checklist ✅
- [ ] MySQL 8.3.0 installed & running
- [ ] Node.js 16.14.2 installed
- [ ] DB script loaded in MySQL console (left open)
- [ ] npm install executed in both BE & FE
- [ ] Backend started with node ./Aplicacion.js
- [ ] Frontend started with npm start
- [ ] App running at http://localhost:5500/

## Tecnologías principales

- **JavaScript Full-Stack** (Node.js + Frontend)
- **TensorFlow.js**
- **Yahoo Finance API**
- **Open Payments API (Interledger)**
- **TailwindCSS**
- **PostgreSQL/MySQL**
- **Cloud Deployment (AWS/GCP/Azure)**

---

## Arquitectura simple

### ¿Cuál es el problema?
Invertir en acciones suele requerir pasarelas de pago cerradas, procesos lentos de fondeo/liquidación y poca integración entre análisis (IA) y ejecución de órdenes. Eso frena a usuarios que quieren operar rápido, con costos bajos y desde distintas billeteras.  

---

### ¿Qué tecnología usarán?
- **JavaScript full-stack**  
- **Frontend:** JavaScript + CSS  
- **IA:** TensorFlow.js  
- **Datos bursátiles:** API de Yahoo Finance (históricos 365 días y precio en tiempo real)  
- **Pagos:** Open Payments (Interledger API)  
- **Backend:** Node.js  
- **Base de datos:** MySQL  

---

### ¿Cuál es la solución?
Plataforma web donde el usuario:  
1. Crea cuenta y conecta su wallet Open Payments.  
2. Busca un ticker; el sistema carga automáticamente 365 días de históricos.  
3. TensorFlow.js genera predicción y recomendación (comprar/vender/mantener).  
4. El usuario ingresa la cantidad; se consulta precio en tiempo real y se ejecuta la orden, fondeada con Open Payments.  
5. Se registra y muestra su portafolio y rendimiento.  

---

### ¿Cuáles son los beneficios?
- Interoperabilidad de pagos (Open Payments): fondeo/liquidación rápidos y con bajas comisiones.  
- Decisiones informadas con IA (señales basadas en 365 días de datos).  
- Experiencia unificada: análisis → recomendación → ejecución → portafolio, en un solo lugar.  
- Escalabilidad y mantenibilidad por arquitectura modular en JS.  

---

### ¿Cuál es su arquitectura/stack simple?
- **Cliente (Web):** JS + CSS  
  - Vistas: Login/Wallet, Buscador, Detalle de acción, Orden  
- **API Backend (Node):**  
  - `/auth`, `/wallet` (Open Payments), `/market` (Yahoo Finance), `/ai` (predicción), `/orders`, `/portfolio`  
- **Servicios externos:**  
  - Yahoo Finance API (histórico + tiempo real)  -- por el momento se carga manualmente
  - Open Payments API (cobros/pagos)  
- **Persistencia:**  
  - MySQL: usuarios  
- **IA:**  
  - TensorFlow.js (server o cliente, según rendimiento)  

---

### ¿Qué funciones son indispensables?
- Autenticación + conexión de wallet Open Payments  
- Predicción TensorFlow.js + recomendación  
- Consulta de precio en tiempo real  
- Creación y ejecución de orden (compra/venta) con cargo a Open Payments  

---

### ¿Quién será responsable de construir qué parte?

**Líder de Proyecto (PO + Data/Backend):**  
- Definición de producto y prioridades  
- TensorFlow.js (features, entrenamiento/ajuste, endpoint de predicción)  
- Backend Node (orquestación, reglas de negocio)  
- Integraciones: Yahoo Finance API y Open Payments API (cobros, webhooks, ledger)  
- Modelo de datos en MySQL y consultoría de seguridad (idempotencia, firmas)  

**Colaborador Técnico (Frontend + Infra/DevOps):**  
- Frontend JS + CSS (buscador, detalle de acción, flujo de orden, portafolio)  
- Integración con la API (estado de pago, estado de orden, notificaciones)  

---

### Diagrama de arquitectura

```mermaid
graph TD
  A[Frontend JS + CSS] --> B[API Node.js]
  B --> C[TensorFlow.js - IA]
  B --> D[Yahoo Finance API]
  B --> E[Open Payments API]
  B --> F[Base de Datos - MySQL]




