"""
Genera los 4 diagramas PNG para el documento Word:
1. Arquitectura del sistema
2. Diagrama ER de la base de datos
3. Flujo de registro por QR
4. Flujo de roles y permisos

Usa graphviz (DOT) para todos. Salida: /home/z/my-project/download/imgs/
"""
import os
from graphviz import Digraph

OUT_DIR = "/home/z/my-project/download/imgs"
os.makedirs(OUT_DIR, exist_ok=True)

# Paleta corporativa
AZUL = "#009DD5"
AZUL_OSCURO = "#007BA8"
VERDE = "#5AB24B"
GRIS = "#706F6F"
NARANJA = "#E67E22"
ROJO = "#DC3545"
AMARILLO = "#F5A623"

# ============================================================
# DIAGRAMA 1: Arquitectura del Sistema
# ============================================================
def diagrama_arquitectura():
    g = Digraph("arquitectura", format="png")
    g.attr(rankdir="TB", bgcolor="white", fontname="Helvetica",
           label="Figura 1. Arquitectura del Sistema de Control de Asistencia",
           labelloc="t", fontsize="16", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="11", style="filled,rounded",
           shape="box", color="#000000")
    g.attr("edge", fontname="Helvetica", fontsize="9", color="#000000")

    # Capa Cliente (Frontend)
    with g.subgraph(name="cluster_cliente") as c:
        c.attr(label="Capa Cliente (Navegador)", style="filled,rounded",
               color=AZUL, fillcolor="#E6F4FA", fontcolor="#000000", fontsize="12")
        c.node("login", "Login\n(AuthContext)", fillcolor="#FFFFFF", color=AZUL)
        c.node("dashboard", "Dashboard Admin\n(DashboardView.tsx)", fillcolor="#FFFFFF", color=AZUL)
        c.node("lector_qr", "Lector QR Guardia\n(LectorQrView.tsx)", fillcolor="#FFFFFF", color=AZUL)
        c.node("rapida", "Registro Rápido\n(AsistenciaRapidaView.tsx)", fillcolor="#FFFFFF", color=AZUL)
        c.node("horario", "Config Horario\n(HorarioView.tsx)", fillcolor="#FFFFFF", color=AZUL)
        c.node("estudiantes", "Gestión Estudiantes\n(EstudiantesView.tsx)", fillcolor="#FFFFFF", color=AZUL)

    # Capa API
    with g.subgraph(name="cluster_api") as c:
        c.attr(label="Capa API (Next.js 16 API Routes)", style="filled,rounded",
               color=VERDE, fillcolor="#EAF6E5", fontcolor="#000000", fontsize="12")
        c.node("auth_api", "/api/auth/login\n(requireAuth)", fillcolor="#FFFFFF", color=VERDE)
        c.node("estudiantes_api", "/api/estudiantes\nCRUD", fillcolor="#FFFFFF", color=VERDE)
        c.node("asistencias_api", "/api/asistencias/registrar\nPOST", fillcolor="#FFFFFF", color=VERDE)
        c.node("reportes_api", "/api/asistencias/reportes/general\nGET", fillcolor="#FFFFFF", color=VERDE)
        c.node("horario_api", "/api/horario\nGET/PUT\n+ evaluarPuntualidad()", fillcolor="#FFFFFF", color=VERDE)
        c.node("dashboard_api", "/api/dashboard/stats\nGET", fillcolor="#FFFFFF", color=VERDE)

    # Capa Datos
    with g.subgraph(name="cluster_datos") as c:
        c.attr(label="Capa de Datos", style="filled,rounded",
               color=GRIS, fillcolor="#F0F2F4", fontcolor="#000000", fontsize="12")
        c.node("prisma", "Prisma ORM\n(db.ts)", fillcolor="#FFFFFF", color=GRIS)
        c.node("sqlite", "SQLite\n(/db/custom.db)", fillcolor="#FFFFFF", color=GRIS, shape="cylinder")

    # Capa WebSocket
    with g.subgraph(name="cluster_ws") as c:
        c.attr(label="Capa WebSocket (Tiempo Real)", style="filled,rounded",
               color=NARANJA, fillcolor="#FDF2E6", fontcolor="#000000", fontsize="12")
        c.node("ws_server", "Socket.io Server\n(Puerto 3003)", fillcolor="#FFFFFF", color=NARANJA)

    # Conexiones Frontend → API
    g.edge("login", "auth_api", label="POST")
    g.edge("dashboard", "dashboard_api", label="GET")
    g.edge("lector_qr", "asistencias_api", label="POST\n(carnet)", color=AZUL_OSCURO)
    g.edge("rapida", "asistencias_api", label="POST")
    g.edge("rapida", "reportes_api", label="GET")
    g.edge("horario", "horario_api", label="GET/PUT")
    g.edge("estudiantes", "estudiantes_api", label="GET/POST/PUT")

    # Conexiones API → Prisma → SQLite
    g.edge("auth_api", "prisma")
    g.edge("estudiantes_api", "prisma")
    g.edge("asistencias_api", "prisma")
    g.edge("asistencias_api", "horario_api", label="evaluarPuntualidad()", style="dashed")
    g.edge("reportes_api", "prisma")
    g.edge("horario_api", "prisma")
    g.edge("dashboard_api", "prisma")
    g.edge("prisma", "sqlite", label="SQL")

    # Conexión API → WebSocket → Frontend (tiempo real)
    g.edge("asistencias_api", "ws_server", label="emit()", color=NARANJA)
    g.edge("ws_server", "dashboard", label="asistencia:registrada", color=NARANJA, style="dashed")
    g.edge("ws_server", "lector_qr", label="asistencia:registrada", color=NARANJA, style="dashed")

    out = g.render(filename="diagrama_arquitectura", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


# ============================================================
# DIAGRAMA 2: ER Base de Datos
# ============================================================
def diagrama_er():
    g = Digraph("er", format="png")
    g.attr(rankdir="LR", bgcolor="white", fontname="Helvetica",
           label="Figura 2. Modelo Entidad-Relación de la Base de Datos",
           labelloc="t", fontsize="16", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="10", shape="record",
           style="filled", color="#000000", fillcolor="#FFFFFF")
    g.attr("edge", fontname="Helvetica", fontsize="10", color="#000000")

    # Tabla Usuario
    g.node("usuario", """{
Usuario (usuarios) |
+ id : Int (PK)\\l
+ username : String (UNIQUE)\\l
+ password : String (bcrypt hash)\\l
+ nombre_completo : String\\l
+ rol : String ('admin'|'guardia')\\l
+ estado : String\\l
+ created_at : DateTime\\l
}""", fillcolor="#E6F4FA")

    # Tabla Estudiante
    g.node("estudiante", """{
Estudiante (estudiantes) |
+ id : Int (PK)\\l
+ carnet : String (UNIQUE)\\l
+ nombre : String\\l
+ apellido : String\\l
+ carrera : String\\l
+ universidad : String\\l
+ correo : String\\l
+ telefono : String?\\l
+ foto : String? (base64)\\l
+ color_tarjeta : String\\l
+ template : String\\l
+ estado : String\\l
+ qr_generado : Boolean\\l
+ fecha_registro : DateTime\\l
}""", fillcolor="#EAF6E5")

    # Tabla Asistencia
    g.node("asistencia", """{
Asistencia (asistencias) |
+ id : Int (PK)\\l
+ id_estudiante : Int (FK)\\l
+ carnet : String\\l
+ fecha_hora : DateTime\\l
+ tipo : String ('entrada'|'salida')\\l
+ metodo : String ('qr'|'manual')\\l
+ estado : String ('exitoso'|'fallido')\\l
+ puntualidad : String ('puntual'|'tardia')\\l
}""", fillcolor="#FDF2E6")

    # Tabla HorarioConfig
    g.node("horario_config", """{
HorarioConfig (horario_config) |
+ id : Int (PK)\\l
+ hora_entrada : String 'HH:MM'\\l
+ tolerancia_min : Int\\l
+ activo : Boolean\\l
+ creado_en : DateTime\\l
+ actualizado_en : DateTime\\l
}""", fillcolor="#F0F2F4")

    # Relaciones
    g.edge("estudiante", "asistencia",
           label="1 : N\\n(asp.asistencia)", arrowhead="crow", arrowtail="tee", dir="both")
    g.edge("horario_config", "asistencia",
           label="Referencia lógica\\n(evaluarPuntualidad)", style="dashed", arrowhead="none")

    out = g.render(filename="diagrama_er", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


# ============================================================
# DIAGRAMA 3: Flujo de Registro por QR
# ============================================================
def diagrama_flujo_qr():
    g = Digraph("flujo_qr", format="png")
    g.attr(rankdir="TB", bgcolor="white", fontname="Helvetica",
           label="Figura 3. Flujo de Registro de Asistencia por Código QR",
           labelloc="t", fontsize="16", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="10", style="filled,rounded",
           shape="box", color="#000000", fillcolor="#FFFFFF")
    g.attr("edge", fontname="Helvetica", fontsize="9", color="#000000")

    # Pasos del flujo
    g.node("start", "INICIO\\nGuardia escanea QR", shape="oval",
           fillcolor="#E6F4FA", color=AZUL)
    g.node("s1", "1. Cámara captura QR\\n(html5-qrcode)", fillcolor="#FFFFFF", color=AZUL)
    g.node("s2", "2. Frontend extrae carnet\\n(ej: 'EST-2026-0001')", fillcolor="#FFFFFF", color=AZUL)
    g.node("s3", "3. POST /api/asistencias/registrar\\nBody: { carnet, tipo?, metodo }\\nHeaders: Bearer <JWT>", fillcolor="#FFFFFF", color=AZUL)
    g.node("s4", "4. requireAuth(req)\\nVerifica token JWT", fillcolor="#FFFFFF", color=VERDE, shape="diamond")
    g.node("s4_no", "401 Unauthorized", shape="oval", fillcolor="#FADBD8", color=ROJO)
    g.node("s5", "5. Buscar estudiante\\npor carnet (Prisma)", fillcolor="#FFFFFF", color=VERDE)
    g.node("s5_no", "404 Estudiante\\nno encontrado", shape="oval", fillcolor="#FADBD8", color=ROJO)
    g.node("s6", "6. Verificar estado\\n= 'activo'", fillcolor="#FFFFFF", color=VERDE, shape="diamond")
    g.node("s6_no", "403 Acceso denegado\\n(estado suspendido/inactivo)", shape="oval", fillcolor="#FADBD8", color=ROJO)
    g.node("s7", "7. Buscar registro de hoy\\npara el carnet", fillcolor="#FFFFFF", color=VERDE)
    g.node("s8", "8. Auto-detectar tipo\\nentrada/salida", fillcolor="#FFFFFF", color=VERDE, shape="diamond")
    g.node("s8_entrada", "tipo = 'entrada'\\n(no hay entrada previa)", fillcolor="#FFFFFF", color=VERDE)
    g.node("s8_salida", "tipo = 'salida'\\n(hay entrada previa)", fillcolor="#FFFFFF", color=VERDE)
    g.node("s9", "9. Evaluar puntualidad\\n(si tipo = entrada)\\nIntl.DateTimeFormat\\nwith timeZone='America/Guatemala'", fillcolor="#FFFFFF", color=NARANJA)
    g.node("s10", "10. INSERT en asistencias\\n(puntualidad calculada)", fillcolor="#FFFFFF", color=GRIS)
    g.node("s11", "11. emitWebSocket\\n('asistencia:registrada')", fillcolor="#FFFFFF", color=NARANJA)
    g.node("s12", "12. HTTP 201 Created\\nJSON: { id, carnet, tipo,\\npuntualidad, fecha_hora }", fillcolor="#FFFFFF", color=AZUL)
    g.node("s13", "13. Frontend muestra\\npanel de confirmación\\ncon badge TARDÍA/PUNTUAL", fillcolor="#FFFFFF", color=AZUL)
    g.node("s14", "14. Dashboard recibe\\nevento WebSocket\\n→ actualización real-time", fillcolor="#FFFFFF", color=AZUL)
    g.node("end", "FIN", shape="oval", fillcolor="#EAF6E5", color=VERDE)

    # Conexiones
    g.edge("start", "s1")
    g.edge("s1", "s2")
    g.edge("s2", "s3")
    g.edge("s3", "s4")
    g.edge("s4", "s4_no", label="token inválido", color=ROJO)
    g.edge("s4", "s5", label="OK")
    g.edge("s5", "s5_no", label="no existe", color=ROJO)
    g.edge("s5", "s6", label="existe")
    g.edge("s6", "s6_no", label="no activo", color=ROJO)
    g.edge("s6", "s7", label="activo")
    g.edge("s7", "s8")
    g.edge("s8", "s8_entrada", label="sin entrada")
    g.edge("s8", "s8_salida", label="con entrada")
    g.edge("s8_entrada", "s9")
    g.edge("s8_salida", "s10", label="saltar\\npuntualidad")
    g.edge("s9", "s10")
    g.edge("s10", "s11")
    g.edge("s11", "s12")
    g.edge("s12", "s13")
    g.edge("s11", "s14", style="dashed", label="paralelo")
    g.edge("s13", "end")
    g.edge("s14", "end", style="dashed")

    out = g.render(filename="diagrama_flujo_qr", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


# ============================================================
# DIAGRAMA 4: Flujo de Roles y Permisos
# ============================================================
def diagrama_roles():
    g = Digraph("roles", format="png")
    g.attr(rankdir="LR", bgcolor="white", fontname="Helvetica",
           label="Figura 4. Flujo de Roles y Permisos del Sistema",
           labelloc="t", fontsize="16", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="10", style="filled,rounded",
           shape="box", color="#000000")
    g.attr("edge", fontname="Helvetica", fontsize="9", color="#000000")

    # Nodo de login
    g.node("login", "POST /api/auth/login\\n{ username, password }", fillcolor="#FFFFFF", color=AZUL)

    # Rol Admin
    with g.subgraph(name="cluster_admin") as c:
        c.attr(label="ROL: ADMIN", style="filled,rounded",
               color=AZUL, fillcolor="#E6F4FA", fontcolor="#000000", fontsize="13")
        c.node("a_dash", "Dashboard\\n(KPIs en tiempo real)", fillcolor="#FFFFFF", color=AZUL)
        c.node("a_est", "Gestión de\\nEstudiantes (CRUD)", fillcolor="#FFFFFF", color=AZUL)
        c.node("a_asis", "Historial de\\nAsistencias", fillcolor="#FFFFFF", color=AZUL)
        c.node("a_hor", "Configuración de\\nHorario (AM/PM)", fillcolor="#FFFFFF", color=AZUL)
        c.node("a_rep", "Reportes\\n(Excel + Word)", fillcolor="#FFFFFF", color=AZUL)
        c.node("a_cre", "Credenciales\\n(6 plantillas)", fillcolor="#FFFFFF", color=AZUL)
        c.node("a_rap", "Registro Rápido\\nManual", fillcolor="#FFFFFF", color=AZUL)
        c.node("a_user", "Gestión de\\nUsuarios", fillcolor="#FFFFFF", color=AZUL)

    # Rol Guardia
    with g.subgraph(name="cluster_guardia") as c:
        c.attr(label="ROL: GUARDIA", style="filled,rounded",
               color=VERDE, fillcolor="#EAF6E5", fontcolor="#000000", fontsize="13")
        c.node("g_qr", "Lector QR\\n(cámara en vivo)", fillcolor="#FFFFFF", color=VERDE)
        c.node("g_rap", "Registro Rápido\\nManual", fillcolor="#FFFFFF", color=VERDE)
        g.node("g_hist", "Historial del día\\n(solo lectura)", fillcolor="#FFFFFF", color=VERDE)
        g.node("g_exp", "Exportar\\n(historial del día)", fillcolor="#FFFFFF", color=VERDE)

    # Endpoints accesibles
    g.node("ep_admin", "Endpoints Admin:\\n• /api/estudiantes (GET/POST/PUT/DELETE)\\n• /api/horario (PUT)\\n• /api/dashboard/stats\\n• /api/asistencias/reportes/*\\n• /api/usuarios (GET/POST)",
           shape="note", fillcolor="#FAFAFA", color=GRIS)
    g.node("ep_guardia", "Endpoints Guardia:\\n• /api/asistencias/registrar\\n• /api/estudiantes (GET)\\n• /api/horario (GET)\\n• /api/asistencias/reportes/general\\n• /api/auth/login",
           shape="note", fillcolor="#FAFAFA", color=GRIS)

    # Flujo
    g.edge("login", "a_dash", label="rol=admin", color=AZUL)
    g.edge("login", "g_qr", label="rol=guardia", color=VERDE)
    g.edge("a_dash", "ep_admin", style="dashed")
    g.edge("g_qr", "ep_guardia", style="dashed")

    # Conexiones internas admin
    g.edge("a_dash", "a_est", style="invis")
    g.edge("a_est", "a_asis", style="invis")
    g.edge("a_asis", "a_hor", style="invis")
    g.edge("a_hor", "a_rep", style="invis")
    g.edge("a_rep", "a_cre", style="invis")
    g.edge("a_cre", "a_rap", style="invis")
    g.edge("a_rap", "a_user", style="invis")

    # Conexiones internas guardia
    g.edge("g_qr", "g_rap", style="invis")
    g.edge("g_rap", "g_hist", style="invis")
    g.edge("g_hist", "g_exp", style="invis")

    out = g.render(filename="diagrama_roles", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


if __name__ == "__main__":
    diagrama_arquitectura()
    diagrama_er()
    diagrama_flujo_qr()
    diagrama_roles()
    print("\nTodos los diagramas generados en:", OUT_DIR)
