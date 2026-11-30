const usuariosIniciales = [ // Crea usuarios temporales para probar el sistema.

  {
    id: 1, // Identificador temporal.
    nombre: 'Ana López', // Nombre del usuario.
    correo: 'ana@email.com', // Correo del usuario.
    telefono: '6641234567', // Teléfono.
    rol: 'Cliente', // Tipo de usuario.
    activo: true // Indica si la cuenta está activa.
  },

  {
    id: 2,
    nombre: 'Carlos Pérez',
    correo: 'carlos@email.com',
    telefono: '6649876543',
    rol: 'Cliente',
    activo: true
  },

  {
    id: 3,
    nombre: 'María García',
    correo: 'maria@email.com',
    telefono: '6645551212',
    rol: 'Cliente',
    activo: true
  },

  {
    id: 4,
    nombre: 'Administrador Punto Color',
    correo: 'admin@puntocolor.com',
    telefono: '',
    rol: 'Administrador',
    activo: true
  }

] // Termina la lista de usuarios.

export default usuariosIniciales // Permite utilizar los usuarios desde App.jsx.