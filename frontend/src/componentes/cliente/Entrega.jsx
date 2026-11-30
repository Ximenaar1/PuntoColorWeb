import { useState } from 'react' // Importa useState para controlar los datos de entrega.

import Encabezado from '../comunes/Encabezado.jsx' // Importa el encabezado principal.


function Entrega({
  cambiarVentana,
  cambiarDatosEntrega
}) { // Crea la pantalla para elegir el tipo de entrega.

  const [tipoEntrega, cambiarTipoEntrega] = useState('recoger') // Guarda el tipo de entrega seleccionado.

  const [nombre, cambiarNombre] = useState('') // Guarda el nombre de quien recibe.

  const [telefono, cambiarTelefono] = useState('') // Guarda el teléfono.

  const [direccion, cambiarDireccion] = useState('') // Guarda calle y número.

  const [colonia, cambiarColonia] = useState('') // Guarda la colonia.

  const [codigoPostal, cambiarCodigoPostal] = useState('') // Guarda el código postal.

  const [ciudad, cambiarCiudad] = useState('') // Guarda la ciudad.

  const [estado, cambiarEstado] = useState('') // Guarda el estado de México.

  const [referencias, cambiarReferencias] = useState('') // Guarda referencias adicionales.


  const estadosMexico = [ // Guarda los estados disponibles para envíos nacionales.

    'Aguascalientes',
    'Baja California',
    'Baja California Sur',
    'Campeche',
    'Chiapas',
    'Chihuahua',
    'Ciudad de México',
    'Coahuila',
    'Colima',
    'Durango',
    'Estado de México',
    'Guanajuato',
    'Guerrero',
    'Hidalgo',
    'Jalisco',
    'Michoacán',
    'Morelos',
    'Nayarit',
    'Nuevo León',
    'Oaxaca',
    'Puebla',
    'Querétaro',
    'Quintana Roo',
    'San Luis Potosí',
    'Sinaloa',
    'Sonora',
    'Tabasco',
    'Tamaulipas',
    'Tlaxcala',
    'Veracruz',
    'Yucatán',
    'Zacatecas'

  ]


  function escribirTelefono(evento) { // Permite escribir únicamente números en el teléfono.

    const soloNumeros = evento.target.value.replace(/\D/g, '')

    if (soloNumeros.length <= 10) {

      cambiarTelefono(soloNumeros)

    }

  }


  function escribirCodigoPostal(evento) { // Permite escribir únicamente números en el código postal.

    const soloNumeros = evento.target.value.replace(/\D/g, '')

    if (soloNumeros.length <= 5) {

      cambiarCodigoPostal(soloNumeros)

    }

  }


  function continuar(evento) { // Valida los datos y continúa al resumen.

    evento.preventDefault()


    if (tipoEntrega === 'envio') { // Realiza validaciones solamente para envío a domicilio.

      if (telefono.length !== 10) {

        alert('El teléfono debe contener exactamente 10 números.')

        return

      }


      if (codigoPostal.length !== 5) {

        alert('El código postal debe contener exactamente 5 números.')

        return

      }


      if (!estado) {

        alert('Selecciona un estado.')

        return

      }

    }


    cambiarDatosEntrega({ // Guarda los datos para utilizarlos en el resumen y pedido.

      tipo: tipoEntrega,

      nombre: tipoEntrega === 'envio'
        ? nombre
        : '',

      telefono: tipoEntrega === 'envio'
        ? telefono
        : '',

      direccion: tipoEntrega === 'envio'
        ? direccion
        : '',

      colonia: tipoEntrega === 'envio'
        ? colonia
        : '',

      codigoPostal: tipoEntrega === 'envio'
        ? codigoPostal
        : '',

      ciudad: tipoEntrega === 'envio'
        ? ciudad
        : '',

      estado: tipoEntrega === 'envio'
        ? estado
        : '',

      pais: 'México',

      referencias: tipoEntrega === 'envio'
        ? referencias
        : ''

    })


    cambiarVentana('resumenCompra') // Abre el resumen de compra.

  }


  return (

    <div className="pagina">

      <Encabezado cambiarVentana={cambiarVentana} />


      <main className="entrega">

        {/* ==================== TÍTULO ==================== */}

        <section className="titulo-entrega">

          <span>
            ENTREGA
          </span>

          <h1>
            ¿Cómo quieres recibir tu pedido?
          </h1>

          <p>
            Puedes recoger tu compra en nuestro local o solicitar envío a domicilio dentro de México.
          </p>

        </section>


        <form onSubmit={continuar}>

          {/* ==================== TIPO DE ENTREGA ==================== */}

          <section className="opciones-entrega">

            <label
              className={
                tipoEntrega === 'recoger'
                  ? 'entrega-seleccionada'
                  : ''
              }
            >

              <input
                type="radio"
                name="tipoEntrega"
                value="recoger"
                checked={tipoEntrega === 'recoger'}
                onChange={() =>
                  cambiarTipoEntrega('recoger')
                }
              />

              <div>

                <strong>
                  Recoger en local
                </strong>

                <span>
                  Recoge personalmente tu pedido cuando esté listo.
                </span>

              </div>

            </label>


            <label
              className={
                tipoEntrega === 'envio'
                  ? 'entrega-seleccionada'
                  : ''
              }
            >

              <input
                type="radio"
                name="tipoEntrega"
                value="envio"
                checked={tipoEntrega === 'envio'}
                onChange={() =>
                  cambiarTipoEntrega('envio')
                }
              />

              <div>

                <strong>
                  Envío a domicilio
                </strong>

                <span>
                  Disponible únicamente dentro de México.
                </span>

              </div>

            </label>

          </section>


          {/* ==================== RECOGER EN LOCAL ==================== */}

          {tipoEntrega === 'recoger' && (

            <section className="informacion-recoger">

              <h2>
                Recoger en local
              </h2>

              <p>
                Cuando tu pedido esté terminado te notificaremos para que puedas recogerlo.
              </p>

              <p>
                El pedido comenzará a producirse únicamente después de cubrir el 100% del pago.
              </p>

            </section>

          )}


          {/* ==================== ENVÍO A DOMICILIO ==================== */}

          {tipoEntrega === 'envio' && (

            <section className="direccion-envio">

              <h2>
                Dirección de envío
              </h2>


              <div className="campos-entrega">

                {/* Nombre */}

                <div>

                  <label htmlFor="nombreEntrega">
                    Nombre de quien recibe
                  </label>

                  <input
                    id="nombreEntrega"
                    type="text"
                    value={nombre}
                    onChange={(evento) =>
                      cambiarNombre(evento.target.value)
                    }
                    required
                  />

                </div>


                {/* Teléfono */}

                <div>

                  <label htmlFor="telefonoEntrega">
                    Teléfono
                  </label>

                  <input
                    id="telefonoEntrega"
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength="10"
                    placeholder="10 dígitos"
                    value={telefono}
                    onChange={escribirTelefono}
                    required
                  />

                  <small>
                    Solo números, 10 dígitos.
                  </small>

                </div>


                {/* Calle */}

                <div className="campo-completo">

                  <label htmlFor="direccionEntrega">
                    Calle y número
                  </label>

                  <input
                    id="direccionEntrega"
                    type="text"
                    value={direccion}
                    onChange={(evento) =>
                      cambiarDireccion(evento.target.value)
                    }
                    required
                  />

                </div>


                {/* Colonia */}

                <div>

                  <label htmlFor="coloniaEntrega">
                    Colonia
                  </label>

                  <input
                    id="coloniaEntrega"
                    type="text"
                    value={colonia}
                    onChange={(evento) =>
                      cambiarColonia(evento.target.value)
                    }
                    required
                  />

                </div>


                {/* Código postal */}

                <div>

                  <label htmlFor="codigoPostalEntrega">
                    Código postal
                  </label>

                  <input
                    id="codigoPostalEntrega"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{5}"
                    maxLength="5"
                    placeholder="5 dígitos"
                    value={codigoPostal}
                    onChange={escribirCodigoPostal}
                    required
                  />

                  <small>
                    Solo números, 5 dígitos.
                  </small>

                </div>


                {/* Ciudad */}

                <div>

                  <label htmlFor="ciudadEntrega">
                    Ciudad / Municipio
                  </label>

                  <input
                    id="ciudadEntrega"
                    type="text"
                    value={ciudad}
                    onChange={(evento) =>
                      cambiarCiudad(evento.target.value)
                    }
                    required
                  />

                </div>


                {/* Estado */}

                <div>

                  <label htmlFor="estadoEntrega">
                    Estado
                  </label>

                  <select
                    id="estadoEntrega"
                    value={estado}
                    onChange={(evento) =>
                      cambiarEstado(evento.target.value)
                    }
                    required
                  >

                    <option value="">
                      Selecciona un estado
                    </option>

                    {estadosMexico.map((estadoMexico) => (

                      <option
                        key={estadoMexico}
                        value={estadoMexico}
                      >
                        {estadoMexico}
                      </option>

                    ))}

                  </select>

                </div>


                {/* País */}

                <div className="campo-completo">

                  <label>
                    País
                  </label>

                  <input
                    type="text"
                    value="México"
                    disabled
                  />

                </div>


                {/* Referencias */}

                <div className="campo-completo">

                  <label htmlFor="referenciasEntrega">
                    Referencias
                  </label>

                  <textarea
                    id="referenciasEntrega"
                    placeholder="Ejemplo: casa blanca, portón negro, entre calle..."
                    value={referencias}
                    onChange={(evento) =>
                      cambiarReferencias(evento.target.value)
                    }
                  />

                </div>

              </div>

            </section>

          )}


          {/* ==================== CONTINUAR ==================== */}

          <div className="acciones-entrega">

            <button
              className="boton-regresar"
              type="button"
              onClick={() =>
                cambiarVentana('carrito')
              }
            >
              REGRESAR AL CARRITO
            </button>


            <button
              className="boton-continuar"
              type="submit"
            >
              CONTINUAR
            </button>

          </div>

        </form>

      </main>

    </div>

  )

}


export default Entrega