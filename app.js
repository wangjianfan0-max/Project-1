/* ============================================================
   오늘의 할 일 · 今日待办
   동작 로직 / 逻辑
   - 데이터는 localStorage 에만 저장 (서버 전송 없음)
   - 화면 문구는 한국어 + 중국어 병기
   ============================================================ */

const STORAGE_KEY = "todo-items-v1";

let tasks = [];

/* ---------- DOM ---------- */
const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

/* ---------- 토스트 (알림) ---------- */
let toastEl = null;
let toastTimer = null;

function showToast(message, isError) {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.toggle("toast--error", !!isError);
  toastEl.classList.add("is-show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toastEl.classList.remove("is-show");
  }, 2200);
}

/* ---------- 저장 / 불러오기 ---------- */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(tasks)) tasks = [];
  } catch (err) {
    tasks = [];
    showToast("저장된 데이터를 읽지 못했습니다. / 读取本地数据失败。", true);
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    showToast("저장에 실패했습니다. / 保存失败，请检查存储空间。", true);
  }
}

/* ---------- 렌더링 ---------- */
function render() {
  list.innerHTML = "";

  if (tasks.length === 0) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  tasks.forEach(function (task) {
    const li = document.createElement("li");
    li.className = "task" + (task.done ? " is-done" : "");

    /* 체크 버튼 */
    const check = document.createElement("button");
    check.className = "task__check";
    check.type = "button";
    check.setAttribute(
      "aria-label",
      task.done ? "완료 취소 / 取消完成" : "완료 표시 / 标记完成"
    );
    check.addEventListener("click", function () {
      toggleTask(task.id);
    });

    /* 본문 */
    const text = document.createElement("div");
    text.className = "task__text";
    text.textContent = task.text;

    /* 삭제 버튼 */
    const del = document.createElement("button");
    del.className = "task__del";
    del.type = "button";
    del.textContent = "×";
    del.setAttribute("aria-label", "삭제 / 删除");
    del.addEventListener("click", function () {
      removeTask(task.id);
    });

    li.appendChild(check);
    li.appendChild(text);
    li.appendChild(del);
    list.appendChild(li);
  });
}

/* ---------- 동작 ---------- */
function addTask() {
  const text = input.value.trim();

  if (text === "") {
    input.classList.add("is-error");
    showToast("할 일을 입력해 주세요. / 请输入待办内容。", true);
    input.focus();
    return;
  }

  if (text.length > 60) {
    showToast("60자 이내로 입력해 주세요. / 请控制在 60 字以内。", true);
    return;
  }

  const duplicated = tasks.some(function (t) {
    return !t.done && t.text.toLowerCase() === text.toLowerCase();
  });

  if (duplicated) {
    showToast("이미 같은 할 일이 있습니다. / 已存在相同的待办。", true);
    return;
  }

  tasks.unshift({
    id: Date.now().toString(36),
    text: text,
    done: false,
    createdAt: new Date().toISOString(),
  });

  input.value = "";
  input.classList.remove("is-error");
  input.focus();

  saveTasks();
  render();
  showToast("추가했습니다. / 已添加。");
}

function toggleTask(id) {
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      tasks[i].done = !tasks[i].done;
      saveTasks();
      render();
      showToast(
        tasks[i].done
          ? "완료했습니다. / 已完成。"
          : "완료를 취소했습니다. / 已取消完成。"
      );
      return;
    }
  }
}

function removeTask(id) {
  const before = tasks.length;

  tasks = tasks.filter(function (t) {
    return t.id !== id;
  });

  if (tasks.length === before) return;

  saveTasks();
  render();
  showToast("삭제했습니다. / 已删除。");
}

/* ---------- 이벤트 ---------- */
addBtn.addEventListener("click", addTask);

input.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

input.addEventListener("input", function () {
  input.classList.remove("is-error");
});

/* ---------- 시작 ---------- */
loadTasks();
render();