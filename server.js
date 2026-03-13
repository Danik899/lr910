const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;

app.use(express.json());

// ===== Вспомогательные функции для работы с JSON =====

function readJSON(file) {
  const filePath = path.join(__dirname, 'data', file);
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw);
}

function writeJSON(file, data) {
  const filePath = path.join(__dirname, 'data', file);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ===== Middleware логирования =====

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ============================================================
//  ТУРЫ (Tours) — GET, POST, PUT, DELETE
// ============================================================

// GET все туры
app.get('/api/tours', (req, res) => {
  try {
    const tours = readJSON('tours.json');
    res.json(tours);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось прочитать данные о турах' });
  }
});

// GET тур по ID
app.get('/api/tours/:id', (req, res) => {
  try {
    const tours = readJSON('tours.json');
    const tour = tours.find(t => t.id === req.params.id);
    if (!tour) {
      return res.status(404).json({ error: 'Тур не найден' });
    }
    res.json(tour);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка при получении тура' });
  }
});

// POST — создать тур (НЕ идемпотентный метод)
app.post('/api/tours', (req, res) => {
  try {
    const { destination, price, duration, description } = req.body;

    if (!destination || price == null || duration == null) {
      return res.status(400).json({ error: 'Не указаны обязательные поля: destination, price, duration' });
    }

    const tours = readJSON('tours.json');
    const newTour = {
      id: uuidv4(),
      destination,
      price,
      duration,
      description: description || ''
    };

    tours.push(newTour);
    writeJSON('tours.json', tours);

    res.status(201).json(newTour);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось создать тур' });
  }
});

// PUT — обновить тур
app.put('/api/tours/:id', (req, res) => {
  try {
    const tours = readJSON('tours.json');
    const index = tours.findIndex(t => t.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Тур не найден' });
    }

    const { destination, price, duration, description } = req.body;

    tours[index] = {
      ...tours[index],
      destination: destination ?? tours[index].destination,
      price: price ?? tours[index].price,
      duration: duration ?? tours[index].duration,
      description: description ?? tours[index].description
    };

    writeJSON('tours.json', tours);
    res.json(tours[index]);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось обновить тур' });
  }
});

// DELETE — удалить тур (НЕ идемпотентный метод)
app.delete('/api/tours/:id', (req, res) => {
  try {
    let tours = readJSON('tours.json');
    const index = tours.findIndex(t => t.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Тур не найден' });
    }

    const deleted = tours.splice(index, 1)[0];
    writeJSON('tours.json', tours);

    res.json({ message: 'Тур удалён', tour: deleted });
  } catch (err) {
    res.status(500).json({ error: 'Не удалось удалить тур' });
  }
});

// ============================================================
//  КЛИЕНТЫ (Clients) — GET, POST, PUT, DELETE
// ============================================================

// GET все клиенты
app.get('/api/clients', (req, res) => {
  try {
    const clients = readJSON('clients.json');
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось прочитать данные о клиентах' });
  }
});

// GET клиент по ID
app.get('/api/clients/:id', (req, res) => {
  try {
    const clients = readJSON('clients.json');
    const client = clients.find(c => c.id === req.params.id);
    if (!client) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }
    res.json(client);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка при получении клиента' });
  }
});

// POST — создать клиента (НЕ идемпотентный)
app.post('/api/clients', (req, res) => {
  try {
    const { name, phone, email, passport } = req.body;

    if (!name || !phone || !email || !passport) {
      return res.status(400).json({ error: 'Не указаны обязательные поля: name, phone, email, passport' });
    }

    const clients = readJSON('clients.json');
    const newClient = { id: uuidv4(), name, phone, email, passport };

    clients.push(newClient);
    writeJSON('clients.json', clients);

    res.status(201).json(newClient);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось создать клиента' });
  }
});

// PUT — обновить клиента
app.put('/api/clients/:id', (req, res) => {
  try {
    const clients = readJSON('clients.json');
    const index = clients.findIndex(c => c.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }

    const { name, phone, email, passport } = req.body;
    clients[index] = {
      ...clients[index],
      name: name ?? clients[index].name,
      phone: phone ?? clients[index].phone,
      email: email ?? clients[index].email,
      passport: passport ?? clients[index].passport
    };

    writeJSON('clients.json', clients);
    res.json(clients[index]);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось обновить клиента' });
  }
});

// DELETE — удалить клиента (НЕ идемпотентный)
app.delete('/api/clients/:id', (req, res) => {
  try {
    let clients = readJSON('clients.json');
    const index = clients.findIndex(c => c.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }

    const deleted = clients.splice(index, 1)[0];
    writeJSON('clients.json', clients);

    res.json({ message: 'Клиент удалён', client: deleted });
  } catch (err) {
    res.status(500).json({ error: 'Не удалось удалить клиента' });
  }
});

// ============================================================
//  БРОНИРОВАНИЯ (Bookings) — GET, POST, PUT, DELETE
// ============================================================

// GET все бронирования
app.get('/api/bookings', (req, res) => {
  try {
    const bookings = readJSON('bookings.json');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось прочитать данные о бронированиях' });
  }
});

// GET бронирование по ID
app.get('/api/bookings/:id', (req, res) => {
  try {
    const bookings = readJSON('bookings.json');
    const booking = bookings.find(b => b.id === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Бронирование не найдено' });
    }
    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка при получении бронирования' });
  }
});

// POST — создать бронирование (НЕ идемпотентный)
app.post('/api/bookings', (req, res) => {
  try {
    const { clientId, tourId, date, status } = req.body;

    if (!clientId || !tourId || !date) {
      return res.status(400).json({ error: 'Не указаны обязательные поля: clientId, tourId, date' });
    }

    // Проверяем существование клиента и тура
    const clients = readJSON('clients.json');
    const tours = readJSON('tours.json');

    if (!clients.find(c => c.id === clientId)) {
      return res.status(400).json({ error: 'Клиент с указанным ID не существует' });
    }
    if (!tours.find(t => t.id === tourId)) {
      return res.status(400).json({ error: 'Тур с указанным ID не существует' });
    }

    const bookings = readJSON('bookings.json');
    const newBooking = {
      id: uuidv4(),
      clientId,
      tourId,
      date,
      status: status || 'ожидание'
    };

    bookings.push(newBooking);
    writeJSON('bookings.json', bookings);

    res.status(201).json(newBooking);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось создать бронирование' });
  }
});

// PUT — обновить бронирование
app.put('/api/bookings/:id', (req, res) => {
  try {
    const bookings = readJSON('bookings.json');
    const index = bookings.findIndex(b => b.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Бронирование не найдено' });
    }

    const { clientId, tourId, date, status } = req.body;
    bookings[index] = {
      ...bookings[index],
      clientId: clientId ?? bookings[index].clientId,
      tourId: tourId ?? bookings[index].tourId,
      date: date ?? bookings[index].date,
      status: status ?? bookings[index].status
    };

    writeJSON('bookings.json', bookings);
    res.json(bookings[index]);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось обновить бронирование' });
  }
});

// DELETE — удалить бронирование (НЕ идемпотентный)
app.delete('/api/bookings/:id', (req, res) => {
  try {
    let bookings = readJSON('bookings.json');
    const index = bookings.findIndex(b => b.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Бронирование не найдено' });
    }

    const deleted = bookings.splice(index, 1)[0];
    writeJSON('bookings.json', bookings);

    res.json({ message: 'Бронирование удалено', booking: deleted });
  } catch (err) {
    res.status(500).json({ error: 'Не удалось удалить бронирование' });
  }
});

// ============================================================
//  Обработка ошибок
// ============================================================

// 404 — маршрут не найден
app.use((req, res) => {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.url} не найден` });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error('Непредвиденная ошибка:', err.message);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

// ============================================================
//  Запуск сервера
// ============================================================

app.listen(PORT, () => {
  console.log(`Сервер турагентства запущен: http://localhost:${PORT}`);
});
