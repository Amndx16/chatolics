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

```mermaid
graph TD
  A[Frontend JS + CSS] --> B[API Node.js]
  B --> C[TensorFlow.js - IA]
  B --> D[Yahoo Finance API]
  B --> E[Open Payments API]
  B --> F[Base de Datos - MySQL]
