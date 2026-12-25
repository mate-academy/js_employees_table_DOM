'use strict';

// write code here
const tableSort = {
  column: -1,
  order: 1,
};

const tbody = document.querySelector('tbody');

const pushNotification = (description, type) => {
  const notification = document.createElement('div');

  notification.classList.add('notification', type);
  notification.setAttribute('data-qa', 'notification');

  const header = document.createElement('h2');

  header.textContent = type[0].toUpperCase() + type.slice(1);
  header.className = 'title';

  const desc = document.createElement('p');

  (description[0].toUpperCase() + description.slice(1))
    .split('\n')
    .forEach((line) => {
      const lineDiv = document.createElement('div');

      lineDiv.append(line);
      desc.append(lineDiv);
    });

  notification.append(header, desc);

  document.body.append(notification);

  setTimeout(() => {
    notification.hidden = true;
  }, 2000);
};

const numValue = (data) => +data.replace('$', '').replaceAll(',', '');

document.querySelector('thead').addEventListener('click', (e) => {
  const th = e.target.closest('TH');

  if (!th) {
    return;
  }

  const rows = [...tbody.rows];
  const columnIndex = th.cellIndex;
  const sortOrder =
    tableSort.column === columnIndex ? (tableSort.order *= -1) : 1;

  const strValue = (row) => row.cells[columnIndex].textContent.trim();

  rows.sort((a, b) => {
    const aString = strValue(a);
    const bString = strValue(b);

    const aNumber = numValue(aString);
    const bNumber = numValue(bString);

    if (!Number.isNaN(aNumber)) {
      return (aNumber - bNumber) * sortOrder;
    }

    return aString.localeCompare(bString) * sortOrder;
  });

  tbody.append(...rows);

  tableSort.column = columnIndex;
  tableSort.order = sortOrder;
});

const NAME_MIN_LENGTH = 4;
const MIN_AGE = 18;
const MAX_AGE = 90;

tbody.addEventListener('click', (e) => {
  tbody.querySelector('.active')?.classList.remove('active');

  const tr = e.target.closest('TR');

  if (!tr) {
    return;
  }

  tr.classList.add('active');
});

tbody.addEventListener('dblclick', (e) => {
  const td = e.target.closest('td');

  if (!td) {
    return;
  }

  const inputInEditMode = document.querySelector('.cell-input');

  if (inputInEditMode) {
    inputInEditMode.blur();
  }

  const validateAndEnd = () => {
    const text = input.value.trim();

    td.textContent = text !== '' ? text : initialValue;

    endEditMode();
  };

  const handleSpecialKeys = (keyE) => {
    if (keyE.key === 'Enter') {
      keyE.preventDefault();
      validateAndEnd();
    } else if (keyE.key === 'Escape') {
      keyE.preventDefault();
      td.textContent = initialValue;
      endEditMode();
    }
  };

  const endEditMode = () => {
    td.innerHTML = td.textContent;
    input.removeEventListener('keydown', handleSpecialKeys);
    input.removeEventListener('blur', validateAndEnd);
  };

  const initialValue = td.textContent;

  td.textContent = '';

  const input = document.createElement('input');

  input.classList.add('cell-input');
  td.append(input);
  input.focus();

  input.addEventListener('keydown', handleSpecialKeys);
  input.addEventListener('blur', validateAndEnd);
});

const form = document.createElement('form');

form.classList.add('new-employee-form');

form.innerHTML = `
    <label>
      Name:
      <input type="text" name="name" data-qa="name" required>
    </label>
    <label>
      Position:
      <input type="text" name="position" data-qa="position" required>
    </label>
    <label>
      Office:
      <select name="office" data-qa="office" required>
      </select>
    </label>
    <label>
      Age:
      <input type="number" name="age"  data-qa="age" required>
    </label>
    <label>
      Salary:
      <input type="number" name="salary" data-qa="salary" required>
    </label>

    <button type="submit">Save to table</button>
`;

const validLocations = [
  'Tokyo',
  'Singapore',
  'London',
  'New York',
  'Edinburgh',
  'San Francisco',
];

validLocations.forEach((element, key) => {
  form.elements.office[key] = new Option(element);
});

document.body.append(form);

form.querySelector('button').addEventListener('click', (e) => {
  e.preventDefault();

  const row = {
    name: form.elements.name.value.trim(),
    position: form.elements.position.value.trim(),
    office: form.elements.office.value,
    age: +form.elements.age.value,
    salary: form.elements.salary.value,
  };

  if (!row.name || !row.position || !row.office || !row.age || !row.salary) {
    pushNotification('Fields cannot be empty.', 'error');

    return;
  }

  if (row.name.length < NAME_MIN_LENGTH) {
    pushNotification(
      `Name cannot be lower than ${NAME_MIN_LENGTH} chars.`,
      'error',
    );

    return;
  }

  if (row.age < MIN_AGE || row.age > MAX_AGE) {
    pushNotification(
      `Age cannot be lower than ${MIN_AGE}\nor higher than ${MAX_AGE}.`,
      'error',
    );

    return;
  }

  row.salary = '$' + (+row.salary).toLocaleString('en-US');

  const tr = document.createElement('tr');

  for (const cellText of Object.values(row)) {
    const td = document.createElement('td');

    td.textContent = cellText;
    tr.append(td);
  }

  tbody.append(tr);

  pushNotification('Row added succesfully.', 'success');

  form.reset();
});
