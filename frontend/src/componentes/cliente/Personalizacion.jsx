import {
  useState
} from 'react'

import Encabezado from '../comunes/Encabezado.jsx'

import './PersonalizacionWhatsApp.css'
import PersonalizacionWeb from './PersonalizacionWeb.jsx'


function Personalizacion({
  cambiarVentana
}) {

  /* =========================================================
     DATOS DEL FORMULARIO
     ========================================================= */

  const [nombre, cambiarNombre] = useState('')

  const [tipoProducto, cambiarTipoProducto] = useState('')

  const [cantidad, cambiarCantidad] = useState('')

  const [descripcion, cambiarDescripcion] = useState('')


  /*
    IMPORTANTE:

    Cambia este número por el WhatsApp real de Punto Color.

    Debe escribirse:
    - con código de país
    - sin +
    - sin espacios
    - sin guiones

    Ejemplo México:
    5216641234567
  */

//AQUI SE CAMBIA EL NUMERO DE TELEFONO
  const numeroWhatsApp = '523121070068'


  /* =========================================================
     ABRIR WHATSAPP
     ========================================================= */

  function solicitarCotizacion(evento) {

    evento.preventDefault()


    if (
      !nombre.trim() ||
      !tipoProducto ||
      !cantidad ||
      !descripcion.trim()
    ) {

      alert(
        'Completa todos los campos antes de solicitar la cotización.'
      )

      return

    }


    if (Number(cantidad) <= 0) {

      alert(
        'La cantidad debe ser mayor a cero.'
      )

      return

    }


    const mensaje = `
Hola, soy ${nombre}.

Me interesa solicitar una cotización personalizada en Punto Color.

Producto: ${tipoProducto}
Cantidad aproximada: ${cantidad}

Descripción:
${descripcion}

¿Me pueden ayudar con la cotización?
    `.trim()


    const mensajeCodificado =
      encodeURIComponent(mensaje)


    const enlaceWhatsApp =
      `https://wa.me/${numeroWhatsApp}?text=${mensajeCodificado}`


    window.open(
      enlaceWhatsApp,
      '_blank',
      'noopener,noreferrer'
    )

  }


  return (

    <div className="pagina">

      <Encabezado
        cambiarVentana={cambiarVentana}
      />


      <main className="personalizacion-whatsapp">
        <PersonalizacionWeb cambiarVentana={cambiarVentana} />
        <details style={{ marginBottom: 30 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700, padding: 12 }}>O también puedes solicitar una cotización por WhatsApp</summary>


        {/* =====================================================
            PRESENTACIÓN
            ===================================================== */}

        <section className="presentacion-personalizados">

          <div className="texto-personalizados">

            <span>
              PERSONALIZADOS
            </span>


            <h1>
              ¿Necesitas algo especial?
            </h1>


            <p>
              Si lo prefieres, también puedes solicitar una cotización mediante WhatsApp.
            </p>


            <p>
              Podemos ayudarte con pedidos especiales, diseños personalizados, logotipos, productos para empresas, eventos y proyectos que requieran una cotización específica.
            </p>


            <div className="ventajas-personalizados">

              <div>

                <strong>
                  01
                </strong>

                <span>
                  Describe tu idea
                </span>

              </div>


              <div>

                <strong>
                  02
                </strong>

                <span>
                  Envíanos tu información
                </span>

              </div>


              <div>

                <strong>
                  03
                </strong>

                <span>
                  Recibe tu cotización
                </span>

              </div>

            </div>

          </div>


          {/* ===================================================
              FORMULARIO
              =================================================== */}

          <form
            className="formulario-personalizados"
            onSubmit={solicitarCotizacion}
          >

            <span className="etiqueta-formulario-personalizados">

              SOLICITA UNA COTIZACIÓN

            </span>


            <h2>
              Cuéntanos qué necesitas
            </h2>


            {/* NOMBRE */}

            <div className="campo-personalizado">

              <label htmlFor="nombrePersonalizado">
                Nombre
              </label>

              <input
                id="nombrePersonalizado"
                type="text"
                placeholder="Tu nombre"
                value={nombre}
                onChange={(evento) =>
                  cambiarNombre(
                    evento.target.value
                  )
                }
                required
              />

            </div>


            {/* PRODUCTO */}

            <div className="campo-personalizado">

              <label htmlFor="productoPersonalizado">
                Tipo de producto
              </label>

              <select
                id="productoPersonalizado"
                value={tipoProducto}
                onChange={(evento) =>
                  cambiarTipoProducto(
                    evento.target.value
                  )
                }
                required
              >

                <option value="">
                  Selecciona una opción
                </option>

                <option value="Playeras">
                  Playeras
                </option>

                <option value="Sudaderas">
                  Sudaderas
                </option>

                <option value="Gorras">
                  Gorras
                </option>

                <option value="Termos">
                  Termos
                </option>

                <option value="Vasos">
                  Vasos
                </option>

                <option value="Letreros">
                  Letreros
                </option>

                <option value="Producto empresarial">
                  Producto empresarial
                </option>

                <option value="Otro">
                  Otro
                </option>

              </select>

            </div>


            {/* CANTIDAD */}

            <div className="campo-personalizado">

              <label htmlFor="cantidadPersonalizada">
                Cantidad aproximada
              </label>

              <input
                id="cantidadPersonalizada"
                type="number"
                min="1"
                placeholder="Ejemplo: 20"
                value={cantidad}
                onChange={(evento) =>
                  cambiarCantidad(
                    evento.target.value
                  )
                }
                required
              />

            </div>


            {/* DESCRIPCIÓN */}

            <div className="campo-personalizado">

              <label htmlFor="descripcionPersonalizada">
                Describe tu idea
              </label>

              <textarea
                id="descripcionPersonalizada"
                placeholder="Ejemplo: Necesito 20 playeras negras con el logotipo de mi empresa al frente y diseño grande en espalda..."
                value={descripcion}
                onChange={(evento) =>
                  cambiarDescripcion(
                    evento.target.value
                  )
                }
                required
              />

            </div>


            {/* AVISO */}

            <div className="aviso-personalizados">

              <strong>
                Importante
              </strong>

              <p>
                Los productos personalizados pueden requerir revisión de diseño, medidas, colores, técnica de impresión y disponibilidad antes de confirmar el precio final.
              </p>

            </div>


            {/* WHATSAPP */}

            <button
              className="boton-whatsapp-personalizados"
              type="submit"
            >
              COTIZAR POR WHATSAPP
            </button>


            <small className="nota-whatsapp">

              Se abrirá WhatsApp con la información de tu solicitud.

            </small>

          </form>

        </section>


        {/* =====================================================
            INFORMACIÓN ADICIONAL
            ===================================================== */}

        <section className="informacion-personalizados">

          <article>

            <span>
              DISEÑO
            </span>

            <h3>
              Envíanos tu logotipo o idea
            </h3>

            <p>
              Por WhatsApp podrás compartir imágenes, logotipos, referencias y archivos relacionados con tu proyecto.
            </p>

          </article>


          <article>

            <span>
              COTIZACIÓN
            </span>

            <h3>
              Precio según proyecto
            </h3>

            <p>
              Revisamos cantidad, producto, técnica y características para ofrecerte una cotización adecuada.
            </p>

          </article>


          <article>

            <span>
              ATENCIÓN
            </span>

            <h3>
              Contacto directo
            </h3>

            <p>
              Un pedido especial puede requerir más información que un producto estándar, por eso lo atendemos directamente.
            </p>

          </article>

        </section>

        </details>
      </main>

    </div>

  )

}


export default Personalizacion