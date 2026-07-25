"""
Genera 4 diagramas PNG para la guía de usuario administrador:
1. Flujo de login
2. Layout del dashboard
3. Flujo para crear estudiante
4. Proceso de exportación de reportes
"""
import os
from graphviz import Digraph

OUT_DIR = "/home/z/my-project/download/imgs"
os.makedirs(OUT_DIR, exist_ok=True)

AZUL = "#009DD5"
AZUL_OSCURO = "#007BA8"
VERDE = "#5AB24B"
GRIS = "#706F6F"
NARANJA = "#E67E22"
ROJO = "#DC3545"
AMARILLO = "#F5A623"

# ============================================================
# DIAGRAMA 1: Flujo de Login
# ============================================================
def diagrama_login():
    g = Digraph("login", format="png")
    g.attr(rankdir="TB", bgcolor="white", fontname="Helvetica",
           label="Figura 1. Flujo de inicio de sesión del administrador",
           labelloc="t", fontsize="16", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="11", style="filled,rounded",
           shape="box", color="#000000", fillcolor="#FFFFFF")
    g.attr("edge", fontname="Helvetica", fontsize="9", color="#000000")

    g.node("start", "INICIO\\nAdministrador abre el navegador", shape="oval",
           fillcolor="#E6F4FA", color=AZUL)
    g.node("s1", "1. Ingresar a la URL\\ndel sistema", fillcolor="#FFFFFF", color=AZUL)
    g.node("s2", "2. Pantalla de login\\nse muestra", fillcolor="#FFFFFF", color=AZUL)
    g.node("s3", "3. Ingresar usuario\\n(ej: admin)", fillcolor="#FFFFFF", color=AZUL)
    g.node("s4", "4. Ingresar contraseña", fillcolor="#FFFFFF", color=AZUL)
    g.node("s5", "5. Clic en botón\\n\"Ingresar\"", fillcolor="#FFFFFF", color=AZUL)
    g.node("s6", "6. Sistema valida\\ncredenciales", fillcolor="#FFFFFF", color=VERDE, shape="diamond")
    g.node("s6_no", "Mensaje de error\\n\"Credenciales inválidas\"", shape="oval",
           fillcolor="#FADBD8", color=ROJO)
    g.node("s7", "7. JWT generado\\n(24h de vigencia)", fillcolor="#FFFFFF", color=VERDE)
    g.node("s8", "8. Redirección al\\nDashboard", fillcolor="#FFFFFF", color=VERDE)
    g.node("end", "FIN\\nSesión iniciada", shape="oval",
           fillcolor="#EAF6E5", color=VERDE)

    g.edge("start", "s1")
    g.edge("s1", "s2")
    g.edge("s2", "s3")
    g.edge("s3", "s4")
    g.edge("s4", "s5")
    g.edge("s5", "s6")
    g.edge("s6", "s6_no", label="credenciales\\nincorrectas", color=ROJO)
    g.edge("s6_no", "s3", label="reintentar", style="dashed", color=ROJO)
    g.edge("s6", "s7", label="OK")
    g.edge("s7", "s8")
    g.edge("s8", "end")

    out = g.render(filename="guia_login", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


# ============================================================
# DIAGRAMA 2: Layout del Dashboard
# ============================================================
def diagrama_dashboard():
    g = Digraph("dashboard", format="png")
    g.attr(rankdir="TB", bgcolor="white", fontname="Helvetica",
           label="Figura 2. Estructura del panel principal (Dashboard)",
           labelloc="t", fontsize="16", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="11", style="filled",
           shape="box", color="#000000", fillcolor="#FFFFFF")

    # Contenedor principal
    with g.subgraph(name="cluster_dash") as c:
        c.attr(label="Dashboard del Administrador", style="filled,rounded",
               color=AZUL, fillcolor="#F5F8FA", fontcolor="#000000", fontsize="14")

        # Header
        c.node("header", "HEADER\\n- Título: \"Dashboard\"\\n- Botón: Cerrar sesión\\n- Indicador: rol actual (admin)",
               fillcolor="#E6F4FA", color=AZUL)

        # KPIs (4 tarjetas)
        with c.subgraph(name="cluster_kpis") as k:
            k.attr(label="KPIs en tiempo real", style="filled,rounded",
                   color=VERDE, fillcolor="#EAF6E5", fontcolor="#000000", fontsize="11")
            k.node("k1", "ENTRADAS\\nTotal del día", fillcolor="#FFFFFF", color=VERDE)
            k.node("k2", "SALIDAS\\nTotal del día", fillcolor="#FFFFFF", color=VERDE)
            k.node("k3", "PUNTUALES\\nEntradas a tiempo", fillcolor="#FFFFFF", color=VERDE)
            k.node("k4", "TARDÍAS\\nEntradas tardías", fillcolor="#FFFFFF", color=AMARILLO)

        # Tabla de últimos registros
        c.node("tabla", "TABLA: Últimos registros\\nColumnas: Carnet | Estudiante | Tipo | Puntualidad | Hora | Método\\nBadge verde: PUNTUAL\\nBadge amarillo: TARDÍA\\nActualización automática vía WebSocket",
               fillcolor="#FFFFFF", color=GRIS)

        # Filtros
        c.node("filtros", "FILTROS DISPONIBLES\\n- Rango de fechas\\n- Carrera\\n- Tipo (entrada/salida)\\n- Puntualidad (puntual/tardía)",
               fillcolor="#FFFFFF", color=NARANJA)

    # Conexiones
    g.edge("header", "k1", style="invis")
    g.edge("k1", "k2", style="invis")
    g.edge("k2", "k3", style="invis")
    g.edge("k3", "k4", style="invis")
    g.edge("k4", "tabla", style="invis")
    g.edge("tabla", "filtros", style="invis")

    out = g.render(filename="guia_dashboard", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


# ============================================================
# DIAGRAMA 3: Flujo para Crear Estudiante
# ============================================================
def diagrama_crear_estudiante():
    g = Digraph("crear_estudiante", format="png")
    g.attr(rankdir="TB", bgcolor="white", fontname="Helvetica",
           label="Figura 3. Flujo para crear un nuevo estudiante",
           labelloc="t", fontsize="16", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="11", style="filled,rounded",
           shape="box", color="#000000", fillcolor="#FFFFFF")
    g.attr("edge", fontname="Helvetica", fontsize="9", color="#000000")

    g.node("start", "INICIO\\nDesde el Dashboard", shape="oval",
           fillcolor="#E6F4FA", color=AZUL)
    g.node("s1", "1. Clic en \"Estudiantes\"\\nen el menú lateral", fillcolor="#FFFFFF", color=AZUL)
    g.node("s2", "2. Clic en botón\\n\"Nuevo Estudiante\"", fillcolor="#FFFFFF", color=AZUL)
    g.node("s3", "3. Formulario se abre\\ncon campos en blanco", fillcolor="#FFFFFF", color=AZUL)
    g.node("s4", "4. Completar campos\\nobligatorios:\\n- Carnet (único)\\n- Nombre y apellido\\n- Carrera\\n- Correo",
           fillcolor="#FFFFFF", color=AZUL)
    g.node("s5", "5. Completar campos\\nopcionales:\\n- Teléfono\\n- Foto (subir archivo)\\n- Color de tarjeta\\n- Plantilla",
           fillcolor="#FFFFFF", color=GRIS)
    g.node("s6", "6. Clic en\\n\"Guardar\"", fillcolor="#FFFFFF", color=AZUL)
    g.node("s7", "7. Sistema valida\\n- Carnet único\\n- Campos requeridos\\n- Formato de correo",
           fillcolor="#FFFFFF", color=VERDE, shape="diamond")
    g.node("s7_no", "Mensaje de error\\nmostrado en pantalla", shape="oval",
           fillcolor="#FADBD8", color=ROJO)
    g.node("s8", "8. Estudiante guardado\\nen base de datos", fillcolor="#FFFFFF", color=VERDE)
    g.node("s9", "9. QR generado\\nautomáticamente", fillcolor="#FFFFFF", color=VERDE)
    g.node("s10", "10. Aparece en la lista\\nde estudiantes", fillcolor="#FFFFFF", color=VERDE)
    g.node("end", "FIN\\nEstudiante creado", shape="oval",
           fillcolor="#EAF6E5", color=VERDE)

    g.edge("start", "s1")
    g.edge("s1", "s2")
    g.edge("s2", "s3")
    g.edge("s3", "s4")
    g.edge("s4", "s5")
    g.edge("s5", "s6")
    g.edge("s6", "s7")
    g.edge("s7", "s7_no", label="validación\\nfallida", color=ROJO)
    g.edge("s7_no", "s4", label="corregir", style="dashed", color=ROJO)
    g.edge("s7", "s8", label="OK")
    g.edge("s8", "s9")
    g.edge("s9", "s10")
    g.edge("s10", "end")

    out = g.render(filename="guia_crear_estudiante", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


# ============================================================
# DIAGRAMA 4: Proceso de Exportación
# ============================================================
def diagrama_exportacion():
    g = Digraph("exportacion", format="png")
    g.attr(rankdir="TB", bgcolor="white", fontname="Helvetica",
           label="Figura 4. Proceso de exportación de reportes",
           labelloc="t", fontsize="16", fontcolor="#000000")
    g.attr("node", fontname="Helvetica", fontsize="11", style="filled,rounded",
           shape="box", color="#000000", fillcolor="#FFFFFF")
    g.attr("edge", fontname="Helvetica", fontsize="9", color="#000000")

    g.node("start", "INICIO\\nNecesitas un reporte", shape="oval",
           fillcolor="#E6F4FA", color=AZUL)
    g.node("s1", "1. Clic en \"Reportes\"\\nen el menú lateral", fillcolor="#FFFFFF", color=AZUL)
    g.node("s2", "2. Seleccionar tipo\\nde reporte:\\n- General (todos)\\n- Por estudiante\\n- Por carrera",
           fillcolor="#FFFFFF", color=AZUL)
    g.node("s3", "3. Definir rango\\nde fechas:\\n- Fecha inicio\\n- Fecha fin",
           fillcolor="#FFFFFF", color=AZUL)
    g.node("s4", "4. Aplicar filtros\\nadicionales (opcional):\\n- Carrera específica\\n- Estado del estudiante",
           fillcolor="#FFFFFF", color=GRIS)
    g.node("s5", "5. Clic en \"Generar\"\\npara ver en pantalla", fillcolor="#FFFFFF", color=AZUL)
    g.node("s6", "6. Revisar resultados\\nen la tabla\\n(verificar que hay datos)",
           fillcolor="#FFFFFF", color=VERDE, shape="diamond")
    g.node("s6_no", "Reporte vacío\\nRevisar filtros\\ny rango de fechas", shape="oval",
           fillcolor="#FDF2E6", color=AMARILLO)
    g.node("s7", "7. Elegir formato\\nde exportación",
           fillcolor="#FFFFFF", color=AZUL)
    g.node("s7a", "7a. Excel (.xlsx)\\nPlantilla con\\ncolumnas y estilos", fillcolor="#FFFFFF", color=VERDE)
    g.node("s7b", "7b. Word (.docx)\\nDocumento con\\ntabla y encabezado", fillcolor="#FFFFFF", color=VERDE)
    g.node("s8", "8. Archivo descargado\\nal navegador", fillcolor="#FFFFFF", color=AZUL)
    g.node("s9", "9. Abrir con Excel\\no Word según formato", fillcolor="#FFFFFF", color=AZUL)
    g.node("end", "FIN\\nReporte disponible\\npara uso institucional", shape="oval",
           fillcolor="#EAF6E5", color=VERDE)

    g.edge("start", "s1")
    g.edge("s1", "s2")
    g.edge("s2", "s3")
    g.edge("s3", "s4")
    g.edge("s4", "s5")
    g.edge("s5", "s6")
    g.edge("s6", "s6_no", label="sin datos", color=AMARILLO)
    g.edge("s6_no", "s3", label="ajustar filtros", style="dashed", color=AMARILLO)
    g.edge("s6", "s7", label="con datos")
    g.edge("s7", "s7a", label="Excel")
    g.edge("s7", "s7b", label="Word")
    g.edge("s7a", "s8")
    g.edge("s7b", "s8")
    g.edge("s8", "s9")
    g.edge("s9", "end")

    out = g.render(filename="guia_exportacion", directory=OUT_DIR, cleanup=True)
    print(f"[OK] {out}")


if __name__ == "__main__":
    diagrama_login()
    diagrama_dashboard()
    diagrama_crear_estudiante()
    diagrama_exportacion()
    print("\nTodos los diagramas de la guía generados en:", OUT_DIR)
