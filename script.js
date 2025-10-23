// Datos iniciales
let services = [
    {
        id: 1,
        name: "Corte clásico",
        description: "Corte tradicional con terminaciones limpias y precisas",
        price: 6000,
        duration: 30,
        image: "https://images.unsplash.com/photo-1567894340315-735d7c361db0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=687&q=80"
    },
    {
        id: 2,
        name: "Corte + barba + Perfilado de cejas",
        description: "Corte de cabello completo con diseño y perfilado, más arreglo y definición de barba",
        price: 10000,
        duration: 45,
        image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=688&q=80"
    },
    {
        id: 3,
        name: "Perfilado de cejas",
        description: "Perfilado profesional con navaja o tijera para un look definido",
        price: 2000,
        duration: 15,
        image: "https://thumbs.dreamstime.com/b/hombre-barbudo-corrigiendo-cejas-en-barber%C3%ADa-un-joven-que-est%C3%A1-haciendo-una-nueva-correcci%C3%B3n-de-peluquero-confianza-guantes-169313017.jpg"
    },
];

// Eliminamos el almacenamiento de turnos en localStorage
let appointments = [];
let galleryImages = [
    "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=688&q=80",
    "https://images.unsplash.com/photo-1567894340315-735d7c361db0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=687&q=80",
    "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=687&q=80",
];

// Configuración de horarios
let scheduleConfig = JSON.parse(localStorage.getItem('banditsSchedule')) || {
    slotDuration: 30,
    openTime: "09:00",
    closeTime: "20:00"
};

// Número de WhatsApp donde recibir los turnos (REEMPLAZA CON TU NÚMERO)
const whatsappNumber = "5493764893454"; // Formato: código país + número sin +

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Ocultar loader después de 2.5 segundos
    setTimeout(() => {
        const loader = document.getElementById('loader');
        loader.classList.add('loader-hidden');
        
        // Remover completamente el loader después de la animación
        setTimeout(() => {
            loader.style.display = 'none';
        }, 800);
    }, 2500);
    
    // Cargar servicios
    loadServices();
    
    // Cargar opciones de servicios en el formulario
    loadServiceOptions();
    
    // Cargar galería
    loadGallery();
    
    // Configurar menú móvil
    setupMobileMenu();
    
    // Configurar formulario de turnos
    setupAppointmentForm();
    
    // Configurar panel de administración
    setupAdminPanel();
    
    // Configurar formulario de servicios
    setupServiceForm();
    
    // Configurar accesos de administrador
    setupAdminAccess();
    
    // Configurar horarios
    setupScheduleConfig();
    
    // Configurar video
    setupVideo();
});

// Configurar el video
function setupVideo() {
    const video = document.querySelector('.hero-video');
    
    // Configurar el video para que se reproduzca automáticamente
    video.play().catch(function(error) {
        console.log('Error al reproducir el video automáticamente:', error);
        // En caso de que falle la reproducción automática, mostrar controles
        video.controls = true;
    });

    // Reiniciar el video cuando termine (por si acaso)
    video.addEventListener('ended', function() {
        this.currentTime = 0;
        this.play();
    });

    // Pausar video cuando no está visible para optimizar rendimiento
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                video.play();
            } else {
                video.pause();
            }
        });
    }, { threshold: 0.5 });

    observer.observe(video);
}

// Cargar servicios en la página
function loadServices() {
    const servicesGrid = document.querySelector('.services-grid');
    servicesGrid.innerHTML = '';
    
    services.forEach(service => {
        const serviceCard = document.createElement('div');
        serviceCard.className = 'service-card';
        serviceCard.innerHTML = `
            <div class="service-image">
                <img src="${service.image}" alt="${service.name}" loading="lazy">
            </div>
            <div class="service-info">
                <h3>${service.name}</h3>
                <p>${service.description}</p>
                <div class="service-price">
                    <span class="price">$${service.price}</span>
                    <span class="service-duration">${service.duration} min</span>
                    <button class="btn book-service" data-id="${service.id}">Sacar Turno</button>
                </div>
            </div>
        `;
        servicesGrid.appendChild(serviceCard);
    });
    
    // Agregar event listeners a los botones de reserva
    document.querySelectorAll('.book-service').forEach(button => {
        button.addEventListener('click', function() {
            const serviceId = parseInt(this.getAttribute('data-id'));
            document.getElementById('service').value = serviceId;
            document.getElementById('appointment').scrollIntoView({ behavior: 'smooth' });
            
            // Actualizar horarios si ya hay una fecha seleccionada
            const dateInput = document.getElementById('date');
            if (dateInput.value) {
                updateTimeSlots(dateInput.value);
            }
        });
    });
}

// Cargar opciones de servicios en el formulario
function loadServiceOptions() {
    const serviceSelect = document.getElementById('service');
    serviceSelect.innerHTML = '<option value="">Selecciona un servicio</option>';
    
    services.forEach(service => {
        const option = document.createElement('option');
        option.value = service.id;
        option.textContent = `${service.name} - $${service.price} (${service.duration} min)`;
        serviceSelect.appendChild(option);
    });
}

// Cargar galería de imágenes
function loadGallery() {
    const galleryGrid = document.querySelector('.gallery-grid');
    galleryGrid.innerHTML = '';
    
    galleryImages.forEach(image => {
        const galleryItem = document.createElement('div');
        galleryItem.className = 'gallery-item';
        galleryItem.innerHTML = `<img src="${image}" alt="Trabajo de barbería" loading="lazy">`;
        galleryGrid.appendChild(galleryItem);
    });
}

// Configurar menú móvil
function setupMobileMenu() {
    const mobileMenu = document.querySelector('.mobile-menu');
    const navMenu = document.querySelector('nav ul');
    const body = document.querySelector('body');
    
    mobileMenu.addEventListener('click', function(e) {
        e.stopPropagation();
        navMenu.classList.toggle('active');
        // Cambiar ícono
        if (navMenu.classList.contains('active')) {
            this.innerHTML = '<i class="fas fa-times"></i>';
            body.style.overflow = 'hidden';
        } else {
            this.innerHTML = '<i class="fas fa-bars"></i>';
            body.style.overflow = '';
        }
    });
    
    // Cerrar menú al hacer clic en un enlace
    document.querySelectorAll('nav ul li a').forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            mobileMenu.innerHTML = '<i class="fas fa-bars"></i>';
            body.style.overflow = '';
        });
    });

    // Cerrar menú al hacer clic fuera de él
    document.addEventListener('click', function(e) {
        if (!e.target.closest('nav') && !e.target.closest('.mobile-menu')) {
            navMenu.classList.remove('active');
            mobileMenu.innerHTML = '<i class="fas fa-bars"></i>';
            body.style.overflow = '';
        }
    });

    // Cerrar menú al redimensionar la ventana (si se cambia a desktop)
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            navMenu.classList.remove('active');
            mobileMenu.innerHTML = '<i class="fas fa-bars"></i>';
            body.style.overflow = '';
        }
    });
}

// Configurar formulario de turnos
function setupAppointmentForm() {
    const form = document.getElementById('appointmentForm');
    const dateInput = document.getElementById('date');
    const timeSelect = document.getElementById('time');
    const timeSlotsContainer = document.getElementById('timeSlots');
    const submitBtn = document.getElementById('submitBtn');
    let selectedTime = '';

    // Configurar fecha mínima (hoy)
    const today = new Date();
    dateInput.min = today.toISOString().split('T')[0];

    // Configurar fecha máxima (3 meses desde hoy)
    const maxDate = new Date();
    maxDate.setMonth(today.getMonth() + 3);
    dateInput.max = maxDate.toISOString().split('T')[0];

    // Manejar cambio de fecha
    dateInput.addEventListener('change', function() {
        const selectedDate = this.value;
        updateTimeSlots(selectedDate);
    });

    // Manejar cambio de servicio
    document.getElementById('service').addEventListener('change', function() {
        if (dateInput.value) {
            updateTimeSlots(dateInput.value);
        }
    });

    // Función para actualizar los horarios disponibles
    function updateTimeSlots(date) {
        const serviceId = parseInt(document.getElementById('service').value);
        
        if (!serviceId) {
            timeSlotsContainer.innerHTML = '<p class="text-muted">Primero selecciona un servicio</p>';
            timeSelect.disabled = true;
            submitBtn.disabled = true;
            return;
        }

        const selectedService = services.find(s => s.id === serviceId);
        const availableSlots = generateTimeSlots(date, selectedService.duration);
        
        timeSlotsContainer.innerHTML = '';
        
        if (availableSlots.length === 0) {
            timeSlotsContainer.innerHTML = '<p class="text-muted">No hay horarios disponibles para esta fecha</p>';
            timeSelect.disabled = true;
            submitBtn.disabled = true;
            return;
        }

        availableSlots.forEach(slot => {
            const timeSlot = document.createElement('div');
            timeSlot.className = `time-slot ${slot.available ? '' : 'disabled'}`;
            timeSlot.textContent = slot.time;
            
            if (slot.available) {
                timeSlot.addEventListener('click', function() {
                    // Remover selección anterior
                    document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                    // Seleccionar nuevo slot
                    this.classList.add('selected');
                    selectedTime = slot.time;
                    timeSelect.value = slot.time;
                    submitBtn.disabled = false;
                });
            }
            
            timeSlotsContainer.appendChild(timeSlot);
        });

        // Actualizar el select tradicional también
        timeSelect.innerHTML = '';
        availableSlots.forEach(slot => {
            const option = document.createElement('option');
            option.value = slot.time;
            option.textContent = slot.time + (slot.available ? '' : ' - No disponible');
            option.disabled = !slot.available;
            timeSelect.appendChild(option);
        });
        
        timeSelect.disabled = false;
    }

    // Generar horarios disponibles
    function generateTimeSlots(date, serviceDuration) {
        const slots = [];
        const openTime = scheduleConfig.openTime;
        const closeTime = scheduleConfig.closeTime;
        const slotDuration = scheduleConfig.slotDuration;
        
        const [openHour, openMinute] = openTime.split(':').map(Number);
        const [closeHour, closeMinute] = closeTime.split(':').map(Number);
        
        let currentTime = new Date(`${date}T${openTime}:00`);
        const endTime = new Date(`${date}T${closeTime}:00`);
        
        // Obtener turnos existentes para esta fecha
        const existingAppointments = appointments.filter(apt => apt.date === date);
        
        while (currentTime < endTime) {
            const timeString = currentTime.toTimeString().substring(0, 5);
            const slotEndTime = new Date(currentTime.getTime() + serviceDuration * 60000);
            
            // Verificar si este slot está disponible
            let available = true;
            
            // Verificar conflictos con turnos existentes
            for (const apt of existingAppointments) {
                const aptStart = new Date(`${date}T${apt.time}:00`);
                const aptEnd = new Date(aptStart.getTime() + getServiceDuration(apt.serviceId) * 60000);
                
                if ((currentTime < aptEnd && slotEndTime > aptStart)) {
                    available = false;
                    break;
                }
            }
            
            // Verificar que no se pase del horario de cierre
            if (slotEndTime > endTime) {
                available = false;
            }
            
            slots.push({
                time: timeString,
                available: available
            });
            
            currentTime = new Date(currentTime.getTime() + slotDuration * 60000);
        }
        
        return slots;
    }

    function getServiceDuration(serviceId) {
        const service = services.find(s => s.id === serviceId);
        return service ? service.duration : 30;
    }

    // Función para enviar mensaje a WhatsApp
    function sendToWhatsApp(appointment) {
        // Formatear el mensaje
        const message = `📅 *NUEVO TURNO - BANDITS BARBERÍA* 📅

👤 *Cliente:* ${appointment.name}
📞 *Teléfono:* ${appointment.phone}
${appointment.email ? `📧 *Email:* ${appointment.email}\n` : ''}
✂️ *Servicio:* ${appointment.service}
💰 *Precio:* $${appointment.price}
⏱️ *Duración:* ${appointment.duration} minutos
📅 *Fecha:* ${appointment.date}
⏰ *Hora:* ${appointment.time}

_Reserva realizada desde la web_`;

        // Codificar el mensaje para URL
        const encodedMessage = encodeURIComponent(message);
        
        // Crear el enlace de WhatsApp
        const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
        
        // Abrir en nueva pestaña
        window.open(whatsappURL, '_blank');
    }

    // Manejar envío del formulario
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const serviceId = parseInt(document.getElementById('service').value);
        const date = document.getElementById('date').value;
        const time = selectedTime || document.getElementById('time').value;
        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        const email = document.getElementById('email').value;
        
        if (!time) {
            alert('Por favor selecciona un horario disponible');
            return;
        }

        const selectedService = services.find(s => s.id === serviceId);
        
        const appointment = {
            id: Date.now(),
            service: selectedService.name,
            serviceId: serviceId,
            date: date,
            time: time,
            name: name,
            phone: phone,
            email: email,
            price: selectedService.price,
            duration: selectedService.duration
        };
        
        // Enviar directamente a WhatsApp en lugar de guardar en localStorage
        sendToWhatsApp(appointment);
        
        alert(`¡Turno reservado con éxito!\n\nSe abrirá WhatsApp para que envíes la confirmación.\n\nServicio: ${selectedService.name}\nFecha: ${date}\nHora: ${time}\nDuración: ${selectedService.duration} minutos\n\nTe esperamos en la barbería.`);
        form.reset();
        timeSlotsContainer.innerHTML = '<p class="text-muted">Selecciona una fecha para ver los horarios disponibles</p>';
        submitBtn.disabled = true;
        selectedTime = '';
    });
}

// Configurar panel de administración
function setupAdminPanel() {
    const adminPanel = document.getElementById('adminPanel');
    const closeAdmin = document.getElementById('closeAdmin');
    const adminTabs = document.querySelectorAll('.admin-tab');
    
    // Cerrar panel
    closeAdmin.addEventListener('click', function() {
        adminPanel.style.display = 'none';
    });
    
    // Cerrar panel al hacer clic fuera
    adminPanel.addEventListener('click', function(e) {
        if (e.target === adminPanel) {
            adminPanel.style.display = 'none';
        }
    });
    
    // Cambiar pestañas
    adminTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remover clase active de todas las pestañas y contenidos
            adminTabs.forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.admin-content').forEach(content => {
                content.classList.remove('active');
            });
            
            // Agregar clase active a la pestaña y contenido seleccionados
            this.classList.add('active');
            document.getElementById(tabId + 'Tab').classList.add('active');
            
            // Cargar datos según la pestaña
            if (tabId === 'appointments') {
                loadAppointmentsList();
            } else if (tabId === 'services') {
                loadAdminServicesList();
            }
        });
    });
}

// Cargar lista de turnos en el panel de administración
function loadAppointmentsList() {
    const appointmentsList = document.getElementById('appointmentsList');
    appointmentsList.innerHTML = '';
    
    // Como ya no guardamos turnos, mostramos mensaje informativo
    appointmentsList.innerHTML = '<p>Los turnos ahora se envían directamente a WhatsApp y no se almacenan localmente.</p>';
}

// Configurar formulario de servicios en el panel de administración
function setupServiceForm() {
    const serviceForm = document.getElementById('serviceForm');
    
    serviceForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('serviceName').value;
        const description = document.getElementById('serviceDescription').value;
        const price = parseInt(document.getElementById('servicePrice').value);
        const image = document.getElementById('serviceImage').value;
        const duration = parseInt(document.getElementById('serviceDuration').value);
        
        const newService = {
            id: services.length > 0 ? Math.max(...services.map(s => s.id)) + 1 : 1,
            name: name,
            description: description,
            price: price,
            image: image,
            duration: duration
        };
        
        services.push(newService);
        localStorage.setItem('banditsServices', JSON.stringify(services));
        serviceForm.reset();
        
        // Actualizar servicios en la página principal
        loadServices();
        loadServiceOptions();
        
        // Actualizar lista de servicios en el panel de administración
        loadAdminServicesList();
        
        alert('Servicio agregado con éxito');
    });
}

// Cargar lista de servicios en el panel de administración
function loadAdminServicesList() {
    const adminServicesList = document.getElementById('adminServicesList');
    adminServicesList.innerHTML = '<h4>Servicios Actuales</h4>';
    
    if (services.length === 0) {
        adminServicesList.innerHTML += '<p>No hay servicios agregados.</p>';
        return;
    }
    
    services.forEach(service => {
        const serviceItem = document.createElement('div');
        serviceItem.className = 'appointment-item';
        serviceItem.innerHTML = `
            <div class="appointment-details">
                <h4>${service.name}</h4>
                <p>${service.description}</p>
                <p>Precio: $${service.price} - Duración: ${service.duration} min</p>
            </div>
            <div class="appointment-actions">
                <button class="delete" data-id="${service.id}">Eliminar</button>
            </div>
        `;
        adminServicesList.appendChild(serviceItem);
    });
    
    // Agregar event listeners a los botones de eliminar
    document.querySelectorAll('#adminServicesList .delete').forEach(button => {
        button.addEventListener('click', function() {
            const serviceId = parseInt(this.getAttribute('data-id'));
            if (confirm('¿Estás seguro de que quieres eliminar este servicio?')) {
                services = services.filter(s => s.id !== serviceId);
                localStorage.setItem('banditsServices', JSON.stringify(services));
                loadServices();
                loadServiceOptions();
                loadAdminServicesList();
            }
        });
    });
}

// Configurar horarios
function setupScheduleConfig() {
    document.getElementById('slotDuration').value = scheduleConfig.slotDuration;
    document.getElementById('openTime').value = scheduleConfig.openTime;
    document.getElementById('closeTime').value = scheduleConfig.closeTime;
    
    document.getElementById('saveSchedule').addEventListener('click', function() {
        scheduleConfig.slotDuration = parseInt(document.getElementById('slotDuration').value);
        scheduleConfig.openTime = document.getElementById('openTime').value;
        scheduleConfig.closeTime = document.getElementById('closeTime').value;
        
        localStorage.setItem('banditsSchedule', JSON.stringify(scheduleConfig));
        alert('Configuración de horarios guardada correctamente');
    });
}

// Configurar acceso al panel de administración
function setupAdminAccess() {
    // Acceso mediante combinación de teclas (Ctrl+Alt+A)
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.altKey && e.key === 'a') {
            e.preventDefault();
            const password = prompt('Ingresa la contraseña de administrador:');
            if (password === 'bandits2023') {
                document.getElementById('adminPanel').style.display = 'block';
                loadAppointmentsList();
                loadAdminServicesList();
            } else {
                alert('Contraseña incorrecta');
            }
        }
    });
}

// Agregar clase text-muted para mensajes informativos
const style = document.createElement('style');
style.textContent = `
    .text-muted {
        color: #6c757d;
        font-style: italic;
    }
`;
document.head.appendChild(style);