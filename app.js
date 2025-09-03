import express from "express";
import tasks from './data/mock.js';

const app = express();
app.use(express.json()); //req.body로 접근하기 위해 필요함

//GET /tasks - 전체 조회
app.get('/tasks', (req, res) => {
  const sort = req.query.sort;
  const count = Number(req.query.count);

  const compareFn = sort === 'oldest'
    ? (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    : (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

  let newTasks = [...tasks].sort(compareFn);

  if (count) {
    newTasks = newTasks.slice(0, count);
  }

  res.json(newTasks);
});

//GET /tasks/:id - 특정 태스크 조회
app.get('/tasks/:id', (req, res) => {
  const id = Number(req.params.id); //항상 문자열
  const task = tasks.find((task) => task.id === id);
  if (task) {
      res.json(task);
  } else {
    res.status(404).json({ message: 'Cannot find given id.' }); //상태 코드 설정
  }
});

app.post('/tasks', (req, res) => {
  const newTask = req.body;
  const ids = tasks.map((task) => task.id);
  newTask.id = Math.max(...ids) + 1;
  newTask.isComplete = false;
  newTask.createdAt = new Date();
  newTask.updatedAt = new Date();

  tasks.push(newTask);
  res.status(201).send(newTask);
});

app.patch('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find((task) => task.id === id);
  if (task) {
    Object.keys(req.body).forEach((key) => {
      task[key] = req.body[key];
    })
    task.updatedAt = new Date();
    res.send(task);
  } else {
    res.status(404).json({ message: 'Cannot find given id.' });
  }
});

app.delete('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = tasks.findIndex((task) => task.id === id); //해당 아이디를 가지고 있는 인덱스를 찾아냄
  // 해당 아이디를 가진 인덱스가 없으면 -1을 반환함
  if (idx >= 0) {
    tasks.splice(idx, 1)
    res.sendStatus(204); //바디 없이 상태 코드만 보냄
  } else {
    res.status(404).json({ message: 'Cannot find given id.' });
  }
});

// 서버 시작
app.listen(3000, () => console.log('Server Started'));
