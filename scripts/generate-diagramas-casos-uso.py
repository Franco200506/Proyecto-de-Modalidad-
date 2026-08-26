"""
Genera 2 diagramas:
1. Casos de Uso del sistema (3 actores: Admin, Guardia, Estudiante)
2. Diagrama de flujo de la base de datos (tablas + relaciones + flujo de datos)
"""
import os
from graphviz import Digraph

OUT_DIR = "/home/z/my-project/download/imgs"
os.makedirs(OUT_DIR, exist_ok=True)

AZUL = "#009DD5"
VERDE = "#5AB24B"
GRIS = "#706F6F"
AMARILLO = "#F5A623"
NARANJA = "#E67E22"
ROJO = "#DC3545"
BLANCO = "#FFFFFF"

# ============================================================
# 1. DIAGRAMA DE CASOS DE USO
# ============================================================
def diagrama_casos_uso():
    g = Digraph("casos_uso", format="png")
    g.attr(rankdir="LR", bgcolor="white", fontname="Helvetica",
           label="Figura 1. Diagrama de Casos de Uso del Sistema",
           labelloc="t", fontsize="18", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="11", style="filled")
    g.attr("edge", fontname="Helvetica", fontsize="9", color="#000000")

    # === ACTORES (forma de stickman/rectángngulo) ===
    # Admin
    with g.subgraph(name="cluster_admin") as c:
        c.attr(label="ADMINISTRADOR", style="filled,rounded",
               color=AZUL, fillcolor="#E6F4FA", fontcolor="#000000", fontsize="13")
        c.node("admin_actor", "👤\\nAdmin", shape="box", style="filled",
               fillcolor=AZUL, fontcolor=BLANCO, color=AZUL, fontsize="12")

    # Guardia
    with g.subgraph(name="cluster_guardia") as c:
        c.attr(label="GUARDIA", style="filled,rounded",
               color=GRIS, fillcolor="#F0F2F4", fontcolor="#000000", fontsize="13")
        c.node("guardia_actor", "👮\\nGuardia", shape="box", style="filled",
               fillcolor=GRIS, fontcolor=BLANCO, color=GRIS, fontsize="12")

    # Estudiante
    with g.subgraph(name="cluster_estudiante") as c:
        c.attr(label="ESTUDIANTE", style="filled,rounded",
               color=VERDE, fillcolor="#EAF6E5", fontcolor="#000000", fontsize="13")
        c.node("estudiante_actor", "🎓\\nEstudiante", shape="box", style="filled",
               fillcolor=VERDE, fontcolor=BLANCO, color=VERDE, fontsize="12")

    # === SISTEMA (caja con casos de uso) ===
    with g.subgraph(name="cluster_sistema") as s:
        s.attr(label="SISTEMA DE CONTROL DE ASISTENCIA", style="filled,rounded",
               color=AZUL, fillcolor="#FAFBFC", fontcolor="#000000", fontsize="14")

        # Casos de uso del Admin
        s.node("cu_login", "Iniciar Sesión", shape="ellipse", fillcolor="#E6F4FA", color=AZUL)
        s.node("cu_gest_est", "Gestionar\\nEstudiantes", shape="ellipse", fillcolor="#E6F4FA", color=AZUL)
        s.node("cu_gest_usu", "Gestionar\\nUsuarios", shape="ellipse", fillcolor="#E6F4FA", color=AZUL)
        s.node("cu_config_hor", "Configurar\\nHorario", shape="ellipse", fillcolor="#E6F4FA", color=AZUL)
        s.node("cu_ver_dash", "Ver Dashboard", shape="ellipse", fillcolor="#E6F4FA", color=AZUL)
        s.node("cu_gen_cred", "Generar\\nCredenciales QR", shape="ellipse", fillcolor="#E6F4FA", color=AZUL)
        s.node("cu_gen_rep", "Generar\\nReportes", shape="ellipse", fillcolor="#E6F4FA", color=AZUL)
        s.node("cu_config_pin", "Configurar PIN\\nEstudiante", shape="ellipse", fillcolor="#E6F4FA", color=AZUL)

        # Casos de uso del Guardia
        s.node("cu_escanear", "Escanear QR", shape="ellipse", fillcolor="#F0F2F4", color=GRIS)
        s.node("cu_reg_manual", "Registro\\nManual", shape="ellipse", fillcolor="#F0F2F4", color=GRIS)
        s.node("cu_ver_hist", "Ver Historial\\ndel Día", shape="ellipse", fillcolor="#F0F2F4", color=GRIS)
        s.node("cu_export_dia", "Exportar Historial\\n del Día", shape="ellipse", fillcolor="#F0F2F4", color=GRIS)

        # Casos de uso del Estudiante
        s.node("cu_ver_carnet", "Ver Carnet\\nDigital", shape="ellipse", fillcolor="#EAF6E5", color=VERDE)
        s.node("cu_ver_hist_est", "Ver Mi\\nHistorial", shape="ellipse", fillcolor="#EAF6E5", color=VERDE)
        s.node("cu_desc_hist", "Descargar Mi\\nHistorial", shape="ellipse", fillcolor="#EAF6E5", color=VERDE)
        s.node("cu_cerrar_sesion", "Cerrar Sesión", shape="ellipse", fillcolor="#FDF2E6", color=AMARILLO)

    # === RELACIONES ACTOR → CASO DE USO ===
    # Admin
    for cu in ["cu_login", "cu_gest_est", "cu_gest_usu", "cu_config_hor",
               "cu_ver_dash", "cu_gen_cred", "cu_gen_rep", "cu_config_pin",
               "cu_cerrar_sesion"]:
        g.edge("admin_actor", cu, color=AZUL)

    # Guardia
    for cu in ["cu_login", "cu_escanear", "cu_reg_manual", "cu_ver_hist",
               "cu_export_dia", "cu_cerrar_sesion"]:
        g.edge("guardia_actor", cu, color=GRIS)

    # Estudiante
    for cu in ["cu_login", "cu_ver_carnet", "cu_ver_hist_est", "cu_desc_hist",
               "cu_cerrar_sesion"]:
        g.edge("estudiante_actor", cu, color=VERDE)

    # === RELACIONES <<include>> ===
    g.edge("cu_escanear", "cu_ver_hist", label=" <<include>>", style="dashed", color=AMARILLO)
    g.edge("cu_reg_manual", "cu_ver_hist", label=" <<include>>", style="dashed", color=AMARILLO)
    g.edge("cu_desc_hist", "cu_ver_hist_est", label=" <<include>>", style="dashed", color=AMARILLO)

    out = g.render(filename="diagrama_casos_uso", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


# ============================================================
# 2. DIAGRAMA DE FLUJO DE BASE DE DATOS
# ============================================================
def diagrama_flujo_bd():
    g = Digraph("flujo_bd", format="png")
    g.attr(rankdir="TB", bgcolor="white", fontname="Helvetica",
           label="Figura 2. Diagrama de Flujo de la Base de Datos",
           labelloc="t", fontsize="18", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="11", style="filled,rounded",
           shape="box", color="#000000")
    g.attr("edge", fontname="Helvetica", fontsize="10", color="#000000")

    # === TABLAS ===
    g.node("usuario", """{
Usuario | 
+ id (PK)\\l
+ username (UNIQUE)\\l
+ password (bcrypt)\\l
+ nombre_completo\\l
+ rol: admin|guardia\\l
+ estado\\l
}""", fillcolor="#E6F4FA", color=AZUL, shape="record")

    g.node("estudiante", """{
Estudiante |
+ id (PK)\\l
+ carnet (UNIQUE)\\l
+ nombre, apellido\\l
+ carrera\\l
+ correo\\l
+ foto (base64)\\l
+ pin (bcrypt, nullable)\\l
+ estado: activo|suspendido\\l
}""", fillcolor="#EAF6E5", color=VERDE, shape="record")

    g.node("asistencia", """{
Asistencia |
+ id (PK)\\l
+ id_estudiante (FK)\\l
+ carnet (denormalizado)\\l
+ fecha_hora\\l
+ tipo: entrada|salida\\l
+ metodo: qr|manual\\l
+ puntualidad: puntual|tardia\\l
+ estado: exitoso|fallido\\l
}""", fillcolor="#FDF2E6", color=AMARILLO, shape="record")

    g.node("horario", """{
HorarioConfig |
+ id (PK)\\l
+ hora_entrada (HH:MM)\\l
+ tolerancia_min (0-120)\\l
+ activo (boolean)\\l
}""", fillcolor="#F0F2F4", color=GRIS, shape="record")

    # === PROCESOS (nodos de acción) ===
    g.node("p_login", "Login\\n(carnet+PIN)", shape="diamond", fillcolor="#FDF2E6", color=AMARILLO)
    g.node("p_escanear", "Escanear QR\\no Registro Manual", shape="diamond", fillcolor="#FDF2E6", color=AMARILLO)
    g.node("p_validar", "¿Estudiante\\nactivo?", shape="diamond", fillcolor="#FDF2E6", color=AMARILLO)
    g.node("p_auto_tipo", "Auto-detectar\\nentrada/salida", shape="diamond", fillcolor="#FDF2E6", color=AMARILLO)
    g.node("p_puntualidad", "Evaluar\\nPuntualidad", shape="diamond", fillcolor="#FDF2E6", color=AMARILLO)
    g.node("p_persistir", "INSERT en\\nAsistencia", shape="box", fillcolor="#E6F4FA", color=AZUL)
    g.node("p_websocket", "Emitir\\nWebSocket", shape="box", fillcolor="#EAF6E5", color=VERDE)
    g.node("p_dashboard", "Actualizar\\nDashboard", shape="box", fillcolor="#E6F4FA", color=AZUL)
    g.node("p_estudiante_hist", "Actualizar\\nHistorial Estudiante", shape="box", fillcolor="#EAF6E5", color=VERDE)

    # === FLUJOS ===
    # Login
    g.edge("estudiante", "p_login", label="carnet+PIN")
    g.edge("p_login", "estudiante", label="verificar pin", style="dashed")

    # Horario → Puntualidad
    g.edge("horario", "p_puntualidad", label="hora_entrada +\\ntolerancia", style="dashed")

    # Flujo principal de registro
    g.edge("p_escanear", "p_validar", label="carnet extraído")
    g.edge("estudiante", "p_validar", label="buscar por carnet", style="dashed")
    g.edge("p_validar", "p_auto_tipo", label="activo ✓", color=VERDE)
    g.edge("p_auto_tipo", "p_puntualidad", label="si es entrada")
    g.edge("p_puntualidad", "p_persistir", label="puntual|tardia")
    g.edge("p_persistir", "asistencia", label="INSERT registro")
    g.edge("p_persistir", "p_websocket", label="evento")
    g.edge("p_websocket", "p_dashboard", label="broadcast", color=AZUL)
    g.edge("p_websocket", "p_estudiante_hist", label="filtrar por carnet", color=VERDE)

    # Relación FK
    g.edge("estudiante", "asistencia", label="1:N\\n(onDelete Cascade)", arrowhead="crow", color=VERDE)

    # Reportes leen de asistencia
    g.node("p_reportes", "Generar Reportes\\n(Excel/Word)", shape="box", fillcolor="#E6F4FA", color=AZUL)
    g.edge("asistencia", "p_reportes", label="SELECT por fechas", style="dashed", color=AZUL)

    out = g.render(filename="diagrama_flujo_bd", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


if __name__ == "__main__":
    print("Generando diagramas...")
    diagrama_casos_uso()
    diagrama_flujo_bd()
    print(f"\nDiagramas generados en: {OUT_DIR}")
