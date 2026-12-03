# Taller de Desarrollo Frontend & Backend for Frontend (BFF) — Capa BFF (`NestJS`)

Servicio intermedio **Backend for Frontend (BFF)** desarrollado con **NestJS**, **TypeScript**, **`@nestjs/axios`** y **`dayjs`**, encargado de consumir, sanitizar, enriquecer y proteger con mecanismos de resiliencia la consulta hacia la API pública de **Feriados Nacionales de Chile (Boostr API)**.

---

## Integrantes del Grupo

| Nombre Completo | Rol USM | Correo Institucional |
| :--- | :--- | :--- |
| **Bastián Antonio Álvarez Soto** | `[REEMPLAZAR_ROL_USM]` | `[REEMPLAZAR_CORREO]@usm.cl` |
| **Eduardo Alfonso Guerra Lobo** | `[REEMPLAZAR_ROL_USM]` | `[REEMPLAZAR_CORREO]@usm.cl` |

---

## Repositorios del Proyecto

- **Repositorio Frontend (`React 19 + MUI`)**: [https://github.com/BalvarezSoto/Taller-Frontend](https://github.com/BalvarezSoto/Taller-Frontend)
- **Repositorio BFF (`NestJS + Axios`)**: [https://github.com/BalvarezSoto/Taller-Frontend-BFF](https://github.com/BalvarezSoto/Taller-Frontend-BFF)

---

## Arquitectura de la Capa BFF

```text
Taller-Frontend-BFF/
├── src/
│   ├── modules/
│   │   └── holidays/
│   │       ├── dto/
│   │       │   ├── holidays-api.dto.ts      # DTO crudo de Boostr API (Externo)
│   │       │   └── holidays-client.dto.ts   # DTO limpio y enriquecido para React (Cliente)
│   │       ├── mapper/
│   │       │   └── holidays.mapper.ts       # Mapper puro con Dayjs (días restantes, leyes, finde largo)
│   │       ├── holidays.controller.ts       # Controlador REST (GET /api/holidays)
│   │       ├── holidays.service.ts          # Servicio HTTP (@nestjs/axios) + Resiliencia y Fallback
│   │       └── holidays.module.ts
│   ├── app.module.ts
│   └── main.ts                              # Configuración global (/api, CORS, puerto 3000)
```

### Características Técnicas Implementadas
1. **Desacoplamiento Estricto**: El cliente web jamás invoca a `https://api.boostr.cl/holidays.json` directamente; toda solicitud pasa por `GET /api/holidays`.
2. **Separación de DTOs (`*ApiDto` vs `*ClientDto`)**: Tipado independiente entre el payload externo y el contrato expuesto a la UI.
3. **Transformación con `HolidaysMapper` + `Dayjs`**:
   - Formateo legible al español chileno (`Viernes 25 de diciembre de 2026`).
   - Cálculo dinámico de días restantes (`Faltan X días`, `¡Es hoy!`, `Hace X días`).
   - Detección automática de **fines de semana largos** (lunes o viernes).
   - Asociación de normativa legal chilena vigente (`Ley N° 2.977`, `Ley N° 19.973`, `Ley N° 20.148`, `Ley N° 21.357`, etc.).
4. **Resiliencia y Fallback**: Si la API externa presenta error `5xx`, caída o *timeout*, `HolidaysService` captura la excepción de forma controlada y retorna un catálogo estructurado de respaldo (`isFallback: true`) sin interrumpir el servicio.

---

## Instrucciones de Ejecución Completa (Ambos Proyectos)

### Requisitos Previos
- **Node.js** `>= 20.x` y **npm** `>= 10.x`.

### Paso 1: Levantar el Servicio BFF (`Taller-Frontend-BFF`)

```bash
cd Taller-Frontend-BFF
npm install
npm run start:dev
```

- El servidor BFF quedará escuchando en: `http://localhost:3000/api/holidays`
- Para probar explícitamente la respuesta degradada de resiliencia (Fallback): `http://localhost:3000/api/holidays?fallback=true`
- *(Opcional)* Puedes copiar `.env.example` a `.env` si deseas personalizar `PORT`, `FRONTEND_ORIGIN` o `HTTP_TIMEOUT_MS`.

### Paso 2: Levantar el Cliente Web (`Taller-Frontend`)

En una segunda terminal:

```bash
cd Taller-Frontend
npm install
npm run dev
```

- Abrir en el navegador: `http://localhost:5173`
- *(Opcional)* Puedes copiar `.env.example` a `.env` para configurar `VITE_BFF_API_URL=http://localhost:3000/api`.
