import datosBancarios from '../../datos/datosBancarios.js'

import './TarjetaDatosBancarios.css'


/*
  Tarjeta con los datos para pagar por
  transferencia o depósito.

  - folio (opcional): si viene, se pide al cliente
    escribirlo en el concepto o referencia.
*/

function TarjetaDatosBancarios({
  folio
}) {

  return (

    <section className="tarjeta-datos-bancarios">

      <div className="cabecera-datos-bancarios">

        <strong>
          Datos para transferencia o depósito
        </strong>

        {datosBancarios.esEjemplo && (

          <span className="etiqueta-datos-ejemplo">
            Datos de ejemplo
          </span>

        )}

      </div>


      <dl>

        <div>
          <dt>Banco</dt>
          <dd>{datosBancarios.banco}</dd>
        </div>

        <div>
          <dt>Titular</dt>
          <dd>{datosBancarios.titular}</dd>
        </div>

        <div>
          <dt>Cuenta</dt>
          <dd>{datosBancarios.cuenta}</dd>
        </div>

        <div>
          <dt>CLABE</dt>
          <dd>{datosBancarios.clabe}</dd>
        </div>

      </dl>


      <p className="folio-datos-bancarios">

        {folio ? (
          <>
            Escribe tu folio{' '}
            <strong>{folio}</strong>{' '}
            en el concepto o referencia.
          </>
        ) : (
          'Al confirmar tu pedido recibirás un folio para escribirlo en el concepto o referencia.'
        )}

      </p>

    </section>

  )

}


export default TarjetaDatosBancarios
