'use strict';

const tableTitle = document.querySelector('thead');
let isOn = false;
let lastHeader = null;
const tbody = document.querySelector('tbody');

tableTitle.addEventListener('click', (e) => {
  const cell = e.target.closest('TH');

  if (!cell) {
    return;
  }

  if (cell === lastHeader) {
    isOn = !isOn;
  } else {
    isOn = true;
    lastHeader = cell;
  }

  sortTable(cell.cellIndex, isOn);
});

tbody.addEventListener('click', (e) => {
  if (!e.target.closest('TR')) {
    return;
  }

  const row = e.target.closest('tr');
  const oldActive = tbody.querySelector('.active');

  if (oldActive) {
    oldActive.classList.remove('active');
  }

  row.classList.add('active');
});

function sortTable(colNumb, turnOn) {
  const rows = [...tbody.rows];

  rows.sort((a, b) => {
    const valueA = a.cells[colNumb].textContent.replace(/[$,]/g, '');
    const valueB = b.cells[colNumb].textContent.replace(/[$,]/g, '');

    if (turnOn) {
      if (Number.isNaN(Number(valueA))) {
        return valueA.localeCompare(valueB);
      }

      return valueA - valueB;
    } else {
      if (Number.isNaN(Number(valueA))) {
        return valueB.localeCompare(valueA);
      }

      return valueB - valueA;
    }
  });

  tbody.append(...rows);
}

const form = document.createElement('form');

form.noValidate = true;

form.className = 'new-employee-form';
inputsForm('input', 'name', 'text', 'Name: ');
inputsForm('input', 'position', 'text', 'Position: ');
inputsForm('select', 'office', 'text', 'Office: ');
inputsForm('input', 'age', 'number', 'Age: ');
inputsForm('input', 'salary', 'number', 'Salary: ');

document.body.append(form);

function inputsForm(element, nameValue, type, content) {
  const nameLabel = document.createElement('label');
  const nameInput = document.createElement(element);

  nameInput.name = nameValue;
  nameInput.dataset.qa = nameValue;
  nameInput.required = true;

  if (element === 'select') {
    const cities = [
      'Tokyo',
      'Singapore',
      'London',
      'New York',
      'Edinburgh',
      'San Francisco',
    ];

    cities.forEach((city) => {
      const option = document.createElement('option');

      option.value = city;
      option.textContent = city;
      nameInput.append(option);
    });
  } else {
    nameInput.type = type;
  }

  nameLabel.textContent = content;
  nameLabel.append(nameInput);

  form.append(nameLabel);
}

const button = document.createElement('button');

button.type = 'submit';
button.textContent = 'Save to table';
form.append(button);

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const data = new FormData(form);
  const emplName = data.get('name');
  const emplPosition = data.get('position');
  const emplAge = data.get('age');
  const emplSalary = data.get('salary');
  const emplOffice = data.get('office');

  const inputs = [emplName, emplPosition, emplOffice, emplAge, emplSalary];

  if (inputs.some((val) => !val.trim())) {
    showNotification('Error', 'Field must not be empty', 'error');

    return;
  }

  if (emplName.length < 4) {
    showNotification('Error', 'Name is too short', 'error');

    return;
  }

  if (emplAge < 18 || emplAge > 90) {
    showNotification('Error', 'Age must be between 18 and 90', 'error');

    return;
  }

  const values = [
    emplName,
    emplPosition,
    emplOffice,
    emplAge,
    '$' + Number(emplSalary).toLocaleString('en-US'),
  ];

  const tr = document.createElement('tr');

  values.forEach((i) => {
    const td = document.createElement('td');

    td.textContent = i;
    tr.append(td);
  });

  tbody.append(tr);
  showNotification('Success', 'Row added successfull', 'success');
  form.reset();
});

function showNotification(title, description, type) {
  const div = document.createElement('div');

  div.classList.add('notification', type);
  div.dataset.qa = 'notification';

  const h2 = document.createElement('h2');

  h2.textContent = title;

  const p = document.createElement('p');

  p.textContent = description;
  div.append(h2, p);
  document.body.append(div);

  setTimeout(() => {
    div.remove();
  }, 2000);
}

tbody.addEventListener('dblclick', (e) => {
  const td = e.target.closest('TD');

  if (!td) {
    return;
  }

  if (document.querySelector('.cell-input')) {
    return;
  }

  const initialValue = td.textContent;

  td.textContent = '';

  const newInput = document.createElement('input');

  newInput.className = 'cell-input';
  newInput.value = initialValue;

  newInput.addEventListener('blur', () => {
    if (newInput.value === '') {
      td.textContent = initialValue;
    } else {
      td.textContent = newInput.value;
    }
  });

  newInput.addEventListener('keydown', (k) => {
    if (k.key !== 'Enter') {
      return;
    }

    if (newInput.value === '') {
      td.textContent = initialValue;
    } else {
      td.textContent = newInput.value;
    }
  });

  td.append(newInput);
  newInput.focus();
});
