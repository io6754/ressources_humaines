// NAVIGATION
const navBtns = document.querySelectorAll(".nav-btn");
const tabs = document.querySelectorAll(".tab");

navBtns.forEach(btn=>{
  btn.onclick = ()=>{
    navBtns.forEach(b=>b.classList.remove("active"));
    tabs.forEach(t=>t.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  }
});

// INPUTS
const nameInput = document.getElementById("name");
const positionInput = document.getElementById("position");
const salaryInput = document.getElementById("salary");
const hireDateInput = document.getElementById("hireDate");

// SELECTS pour congés et absences
const leaveSelect = document.getElementById("leaveName");
const absSelect = document.getElementById("absName");

// DATA
let employees = JSON.parse(localStorage.getItem("employees")) || [];
let leaves = JSON.parse(localStorage.getItem("leaves")) || [];
let absences = JSON.parse(localStorage.getItem("absences")) || [];

// TABLES
const table = document.getElementById("employeeTable");
const form = document.getElementById("employeeForm");
const leaveForm = document.getElementById("leaveForm");
const absenceForm = document.getElementById("absenceForm");

// RENDER
function render(){
  // EMPLOYES
  table.innerHTML = "";
  employees.forEach((e,i)=>{
    table.innerHTML += `
      <tr>
        <td>${e.name || "—"}</td>
        <td>${e.position}</td>
        <td>${e.salary}</td>
        <td>${e.hireDate}</td>
        <td>
          <button class="action-btn edit" onclick="edit(${i})">✏️</button>
          <button class="action-btn delete" onclick="del(${i})">🗑</button>
        </td>
      </tr>
    `;
  });

  // REMPLIR SELECT CONGÉS/ABSENCES
  leaveSelect.innerHTML = absSelect.innerHTML = "";
  employees.forEach(e=>{
    leaveSelect.innerHTML += `<option value="${e.name}">${e.name}</option>`;
    absSelect.innerHTML += `<option value="${e.name}">${e.name}</option>`;
  });

  // CONGES
  const leaveTable = document.getElementById("leaveList");
  leaveTable.innerHTML = "";
  leaves.forEach(l=>{
    leaveTable.innerHTML += `
      <tr>
        <td>${l.name}</td>
        <td>${l.start}</td>
        <td>${l.end}</td>
      </tr>
    `;
  });

  // ABSENCES
  const absTable = document.getElementById("absenceList");
  absTable.innerHTML = "";
  absences.forEach(a=>{
    absTable.innerHTML += `
      <tr>
        <td>${a.name}</td>
        <td>${a.date}</td>
      </tr>
    `;
  });

  updateChart();
  updateStats();
}

// ADD EMPLOYE
form.onsubmit = (e)=>{
  e.preventDefault();
  const emp = {
    name: nameInput.value,
    position: positionInput.value,
    salary: salaryInput.value,
    hireDate: hireDateInput.value
  };
  employees.push(emp);
  localStorage.setItem("employees", JSON.stringify(employees));
  render();
  form.reset();
};

// DELETE & EDIT EMPLOYE
function del(i){
  employees.splice(i,1);
  localStorage.setItem("employees", JSON.stringify(employees));
  render();
}

function edit(i){
  const e = employees[i];
  nameInput.value = e.name;
  positionInput.value = e.position;
  salaryInput.value = e.salary;
  hireDateInput.value = e.hireDate;
  del(i);
}

// ADD CONGE
leaveForm.onsubmit = e=>{
  e.preventDefault();
  const l = {
    name: leaveSelect.value,
    start: document.getElementById("leaveStart").value,
    end: document.getElementById("leaveEnd").value
  };
  leaves.push(l);
  localStorage.setItem("leaves", JSON.stringify(leaves));
  render();
  leaveForm.reset();
};

// ADD ABSENCE
absenceForm.onsubmit = e=>{
  e.preventDefault();
  const a = {
    name: absSelect.value,
    date: document.getElementById("absDate").value
  };
  absences.push(a);
  localStorage.setItem("absences", JSON.stringify(absences));
  render();
  absenceForm.reset();
};

// CHART
const ctx = document.getElementById("chart").getContext("2d");
let gradient = ctx.createLinearGradient(0,0,0,400);
gradient.addColorStop(0,"#00c6ff");
gradient.addColorStop(1,"#0072ff");

let chart = new Chart(ctx,{
  type:"bar",
  data:{ labels:[], datasets:[{ label:"Salaire des employés", data:[], backgroundColor:gradient, borderRadius:10 }] },
  options:{
    responsive:true,
    plugins:{ legend:{ labels:{ color:"white" } } },
    scales:{ x:{ ticks:{ color:"white" } }, y:{ ticks:{ color:"white" } } }
  }
});

function updateChart(){
  chart.data.labels = employees.map(e=>e.name);
  chart.data.datasets[0].data = employees.map(e=>Number(e.salary));
  chart.update();
}

// STATS
function updateStats(){
  document.getElementById("totalEmployees").textContent = employees.length;
  let total = employees.reduce((sum,e)=> sum + Number(e.salary),0);
  document.getElementById("avgSalary").textContent = employees.length ? Math.round(total/employees.length) : 0;
  document.getElementById("totalAbs").textContent = absences.length;
}

// INIT
render();