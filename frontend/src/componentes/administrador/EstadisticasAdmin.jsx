import {
  useEffect,
  useState
} from 'react'

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'

import MenuAdministrador from './MenuAdministrador.jsx'

import {
  obtenerEstadisticasAdmin
} from '../../servicios/api.js'

import {
  usarTema
} from '../../contexto/TemaContexto.jsx'

import './EstadisticasAdmin.css'


/* =========================================================
   COLORES DE LAS GRÁFICAS
   ========================================================= */

/*
  Recharts dibuja en SVG y no lee las variables de CSS,
  por eso los colores van aquí. Son los mismos valores
  que EstadisticasAdmin.css usa en cada modo.
*/

const COLORES = {

  claro: {
    barra: '#ee0060',
    texto: '#23232e',
    textoSuave: '#777783',
    rejilla: '#ececf1',
    cursor: 'rgba(238, 0, 96, 0.06)'
  },

  oscuro: {
    barra: '#ff4d8f',
    texto: '#f2f2f5',
    textoSuave: '#b9bac3',
    rejilla: '#30333d',
    cursor: 'rgba(255, 77, 143, 0.10)'
  }

}


/* Estados en el orden en que avanza un pedido */

const ESTADOS_PEDIDO = [
  'Pendiente',
  'En producción',
  'Listo para entregar',
  'Entregado'
]


/* =========================================================
   FORMATOS
   ========================================================= */

const formatoDinero =
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  })

const formatoDineroEntero =
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0
  })

const formatoDineroCorto =
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    notation: 'compact',
    maximumFractionDigits: 1
  })


function formatearDinero(
  cantidad
) {

  return formatoDinero.format(
    Number(cantidad || 0)
  )

}


function mesActual() {

  const hoy =
    new Date()

  return `${hoy.getFullYear()}-${String(
    hoy.getMonth() + 1
  ).padStart(2, '0')}`

}


/* 'AAAA-MM' → texto, por ejemplo «dic 26» o «diciembre de 2026» */

function nombreMes(
  clave,
  opciones
) {

  const [anio, mes] =
    clave.split('-').map(Number)

  return new Date(anio, mes - 1, 1)
    .toLocaleDateString('es-MX', opciones)

}


function formatearFecha(
  fecha
) {

  if (!fecha) {
    return '-'
  }

  return new Date(fecha)
    .toLocaleDateString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })

}


/* Nombres largos se recortan en el eje; el tooltip muestra el completo */

function recortar(
  texto
) {

  const limpio =
    String(texto || '')

  return limpio.length > 20
    ? `${limpio.slice(0, 19)}…`
    : limpio

}


/*
  Si en la base aún no existe «Listo para entregar»
  (falta la migración), se muestra con 0.
*/

function completarEstados(
  lista
) {

  const conteos =
    new Map(
      lista.map((fila) => [
        fila.estado,
        fila.pedidos
      ])
    )

  const conocidos =
    ESTADOS_PEDIDO.map((estado) => ({
      estado,
      pedidos: conteos.get(estado) || 0
    }))

  const otros =
    lista.filter(
      (fila) =>
        !ESTADOS_PEDIDO.includes(fila.estado)
    )

  return [
    ...conocidos,
    ...otros
  ]

}


/* =========================================================
   TOOLTIP
   ========================================================= */

/*
  Recharts le pasa active y payload. titulo y renglones
  dicen qué mostrar para cada gráfica.
*/

function TooltipGrafica({
  active,
  payload,
  titulo,
  renglones
}) {

  if (
    !active ||
    !payload ||
    payload.length === 0
  ) {
    return null
  }

  const fila =
    payload[0].payload

  return (

    <div className="tooltip-estadisticas">

      <strong>
        {titulo(fila)}
      </strong>

      {renglones(fila).map(
        ([etiqueta, valor]) => (

          <span key={etiqueta}>
            {etiqueta}: <b>{valor}</b>
          </span>

        )
      )}

    </div>

  )

}


/* =========================================================
   GRÁFICA DE BARRAS HORIZONTALES
   (top de productos y pedidos por estado)
   ========================================================= */

function GraficaHorizontal({
  datos,
  claveNombre,
  claveValor,
  formatoValor,
  renglonesTooltip,
  colores
}) {

  return (

    <ResponsiveContainer
      width="100%"
      height={datos.length * 44 + 16}
    >

      <BarChart
        data={datos}
        layout="vertical"
        margin={{
          top: 8,
          right: 96,
          bottom: 8,
          left: 0
        }}
      >

        <XAxis
          type="number"
          hide
        />

        <YAxis
          type="category"
          dataKey={claveNombre}
          width={150}
          tickLine={false}
          axisLine={false}
          tickFormatter={recortar}
          tick={{
            fill: colores.texto,
            fontSize: 12
          }}
        />

        <Tooltip
          cursor={{
            fill: colores.cursor
          }}
          content={
            <TooltipGrafica
              titulo={(fila) => fila[claveNombre]}
              renglones={renglonesTooltip}
            />
          }
        />

        <Bar
          dataKey={claveValor}
          fill={colores.barra}
          radius={[0, 4, 4, 0]}
          maxBarSize={24}
        >

          <LabelList
            dataKey={claveValor}
            position="right"
            formatter={formatoValor}
            fill={colores.texto}
            fontSize={12}
          />

        </Bar>

      </BarChart>

    </ResponsiveContainer>

  )

}


/* =========================================================
   COMPONENTE PRINCIPAL
   ========================================================= */

function EstadisticasAdmin({
  cambiarVentana,
  cerrarSesion
}) {

  const {
    modoOscuro
  } = usarTema()

  const colores =
    modoOscuro
      ? COLORES.oscuro
      : COLORES.claro


  /* ================= ESTADOS ================= */

  const [
    mes,
    cambiarMes
  ] = useState(mesActual)

  const [
    datos,
    cambiarDatos
  ] = useState(null)

  const [
    cargando,
    cambiarCargando
  ] = useState(true)

  const [
    error,
    cambiarError
  ] = useState('')

  const [
    recargas,
    cambiarRecargas
  ] = useState(0)


  /* ================= CARGAR ================= */

  /*
    El aviso de «cargando» se enciende desde el evento que
    pide los datos (cambiar de mes o ACTUALIZAR), no dentro
    del efecto.
  */

  function prepararCarga() {

    cambiarCargando(true)
    cambiarError('')

  }


  /*
    Si se cambia de mes rápido, solo se usa la respuesta
    del último mes pedido (vigente = false descarta las demás).
  */

  useEffect(() => {

    let vigente = true

    obtenerEstadisticasAdmin(mes)
      .then((respuesta) => {
        if (vigente) {
          cambiarDatos(respuesta)
        }
      })
      .catch((errorPeticion) => {
        if (vigente) {
          cambiarError(
            errorPeticion.message ||
            'No fue posible obtener las estadísticas.'
          )
        }
      })
      .finally(() => {
        if (vigente) {
          cambiarCargando(false)
        }
      })

    return () => {
      vigente = false
    }

  }, [mes, recargas])


  /* ================= DATOS PARA LA VISTA ================= */

  const tarjetas =
    datos?.tarjetas

  const ventasPorMes =
    datos?.ventas_por_mes || []

  const maximoVentas =
    Math.max(
      0,
      ...ventasPorMes.map((fila) => fila.ingresos)
    )

  /* Eje en pesos completos hasta 10 mil; después, compacto («$15 mil») */

  const formatoEjeVentas =
    (valor) =>
      maximoVentas < 10000
        ? formatoDineroEntero.format(valor)
        : formatoDineroCorto.format(valor)

  const estados =
    completarEstados(
      datos?.pedidos_por_estado || []
    )

  const tooltipProducto =
    (fila) => [
      ['Piezas', fila.piezas],
      ['Ingresos', formatearDinero(fila.ingresos)]
    ]


  return (

    <div className="administrador">


      <MenuAdministrador
        cambiarVentana={cambiarVentana}
        cerrarSesion={cerrarSesion}
      />


      <main className="contenido-administrador estadisticas-admin">


        {/* ==================== ENCABEZADO ==================== */}

        <section className="encabezado-admin encabezado-estadisticas">

          <div>

            <span>
              ADMINISTRACIÓN
            </span>

            <h1>
              Estadísticas
            </h1>

            <p>
              Montos en pesos (MXN). Son ingresos cobrados, no ganancia: el sistema no registra costos.
            </p>

          </div>


          <div className="filtro-estadisticas">

            <label htmlFor="mesEstadisticas">
              Mes
            </label>

            <input
              id="mesEstadisticas"
              type="month"
              value={mes}
              max={mesActual()}
              onChange={(evento) => {
                if (evento.target.value) {
                  prepararCarga()
                  cambiarMes(evento.target.value)
                }
              }}
            />

            <button
              type="button"
              className="boton-actualizar-estadisticas"
              onClick={() => {
                prepararCarga()
                cambiarRecargas((n) => n + 1)
              }}
              disabled={cargando}
            >
              {cargando
                ? 'ACTUALIZANDO...'
                : 'ACTUALIZAR'}
            </button>

          </div>

        </section>


        {error && (

          <p className="error-estadisticas" role="alert">
            {error}
          </p>

        )}


        {!datos && cargando && (

          <p className="vacio-estadisticas">
            Cargando estadísticas...
          </p>

        )}


        {datos && (

          <>

            {/* ==================== TARJETAS ==================== */}

            <section className="tarjetas-estadisticas">

              <article>
                <span>INGRESOS COBRADOS</span>
                <strong>{formatearDinero(tarjetas.ingresos_cobrados)}</strong>
                <p>Pagos confirmados en {nombreMes(datos.mes, { month: 'long', year: 'numeric' })}</p>
              </article>

              <article>
                <span>PEDIDOS DEL MES</span>
                <strong>{tarjetas.pedidos_mes}</strong>
                <p>Creados en el mes, pagados o no</p>
              </article>

              <article>
                <span>TICKET PROMEDIO</span>
                <strong>{formatearDinero(tarjetas.ticket_promedio)}</strong>
                <p>
                  De {tarjetas.pedidos_pagados_mes}
                  {tarjetas.pedidos_pagados_mes === 1 ? ' pedido pagado' : ' pedidos pagados'} al 100 %
                </p>
              </article>

              <article>
                <span>POR COBRAR (HOY)</span>
                <strong>{formatearDinero(tarjetas.por_cobrar)}</strong>
                <p>
                  {tarjetas.pedidos_por_cobrar}
                  {tarjetas.pedidos_por_cobrar === 1 ? ' pedido con saldo' : ' pedidos con saldo'}
                </p>
              </article>

            </section>


            {/* ==================== TOP DE PRODUCTOS ==================== */}

            <section className="rejilla-estadisticas">

              <article className="caja-estadisticas">

                <h2>Más vendidos por piezas</h2>
                <p className="nota-estadisticas">Top 5 del mes · solo pedidos pagados al 100 %</p>

                {datos.top_piezas.length === 0 ? (
                  <p className="vacio-estadisticas">
                    Sin pedidos pagados al 100 % en este mes.
                  </p>
                ) : (
                  <GraficaHorizontal
                    datos={datos.top_piezas}
                    claveNombre="nombre"
                    claveValor="piezas"
                    formatoValor={(valor) => `${valor} pzas`}
                    renglonesTooltip={tooltipProducto}
                    colores={colores}
                  />
                )}

              </article>


              <article className="caja-estadisticas">

                <h2>Más vendidos por ingresos</h2>
                <p className="nota-estadisticas">Top 5 del mes · solo pedidos pagados al 100 %</p>

                {datos.top_ingresos.length === 0 ? (
                  <p className="vacio-estadisticas">
                    Sin pedidos pagados al 100 % en este mes.
                  </p>
                ) : (
                  <GraficaHorizontal
                    datos={datos.top_ingresos}
                    claveNombre="nombre"
                    claveValor="ingresos"
                    formatoValor={formatearDinero}
                    renglonesTooltip={tooltipProducto}
                    colores={colores}
                  />
                )}

              </article>

            </section>


            {/* ==================== VENTAS POR MES ==================== */}

            <section className="rejilla-estadisticas rejilla-ancha">

              <article className="caja-estadisticas">

                <h2>Ingresos cobrados por mes</h2>
                <p className="nota-estadisticas">
                  Últimos 12 meses hasta {nombreMes(datos.mes, { month: 'long', year: 'numeric' })}
                </p>

                <ResponsiveContainer
                  width="100%"
                  height={280}
                >

                  <BarChart
                    data={ventasPorMes}
                    margin={{
                      top: 12,
                      right: 8,
                      bottom: 0,
                      left: 8
                    }}
                  >

                    <CartesianGrid
                      vertical={false}
                      stroke={colores.rejilla}
                    />

                    <XAxis
                      dataKey="mes"
                      interval={0}
                      tickLine={false}
                      axisLine={{ stroke: colores.rejilla }}
                      tickFormatter={(clave) =>
                        nombreMes(clave, { month: 'short', year: '2-digit' })
                      }
                      tick={{
                        fill: colores.textoSuave,
                        fontSize: 11
                      }}
                    />

                    <YAxis
                      width={84}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={formatoEjeVentas}
                      tick={{
                        fill: colores.textoSuave,
                        fontSize: 11
                      }}
                    />

                    <Tooltip
                      cursor={{
                        fill: colores.cursor
                      }}
                      content={
                        <TooltipGrafica
                          titulo={(fila) =>
                            nombreMes(fila.mes, { month: 'long', year: 'numeric' })
                          }
                          renglones={(fila) => [
                            ['Ingresos cobrados', formatearDinero(fila.ingresos)]
                          ]}
                        />
                      }
                    />

                    <Bar
                      dataKey="ingresos"
                      fill={colores.barra}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={24}
                    />

                  </BarChart>

                </ResponsiveContainer>


                <details className="datos-estadisticas">

                  <summary>Ver como tabla</summary>

                  <table>
                    <thead>
                      <tr>
                        <th>Mes</th>
                        <th>Ingresos cobrados</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ventasPorMes.map((fila) => (
                        <tr key={fila.mes}>
                          <td>{nombreMes(fila.mes, { month: 'long', year: 'numeric' })}</td>
                          <td>{formatearDinero(fila.ingresos)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                </details>

              </article>


              {/* ==================== PEDIDOS POR ESTADO ==================== */}

              <article className="caja-estadisticas">

                <h2>Pedidos por estado</h2>
                <p className="nota-estadisticas">Todos los pedidos, al día de hoy</p>

                <GraficaHorizontal
                  datos={estados}
                  claveNombre="estado"
                  claveValor="pedidos"
                  formatoValor={(valor) => valor}
                  renglonesTooltip={(fila) => [
                    ['Pedidos', fila.pedidos]
                  ]}
                  colores={colores}
                />

              </article>

            </section>


            {/* ==================== PEDIDOS POR COBRAR ==================== */}

            <section className="caja-estadisticas">

              <h2>Pedidos por cobrar</h2>
              <p className="nota-estadisticas">Al día de hoy · del más antiguo al más nuevo</p>

              {datos.pedidos_por_cobrar.length === 0 ? (

                <p className="vacio-estadisticas">
                  No hay pedidos con saldo pendiente.
                </p>

              ) : (

                <div className="tabla-cobrar-contenedor">

                  <table className="tabla-cobrar">

                    <thead>
                      <tr>
                        <th>Folio</th>
                        <th>Cliente</th>
                        <th>Fecha</th>
                        <th className="numero">Total</th>
                        <th className="numero">Pagado</th>
                        <th className="numero">Saldo</th>
                        <th className="numero">Días</th>
                      </tr>
                    </thead>

                    <tbody>
                      {datos.pedidos_por_cobrar.map((pedido) => (
                        <tr key={pedido.id_pedido}>
                          <td><strong>{pedido.folio}</strong></td>
                          <td>
                            {pedido.cliente}
                            <span className="tipo-cliente">{pedido.tipo_cliente}</span>
                          </td>
                          <td>{formatearFecha(pedido.fecha)}</td>
                          <td className="numero">{formatearDinero(pedido.total)}</td>
                          <td className="numero">{formatearDinero(pedido.pagado)}</td>
                          <td className="numero saldo-cobrar">{formatearDinero(pedido.saldo)}</td>
                          <td className="numero">{pedido.dias}</td>
                        </tr>
                      ))}
                    </tbody>

                  </table>

                </div>

              )}

            </section>

          </>

        )}

      </main>

    </div>

  )

}


export default EstadisticasAdmin
