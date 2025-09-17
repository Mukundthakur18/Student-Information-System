document.addEventListener('DOMContentLoaded', function () {
  const modal = document.getElementById('studentModal');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalClose = document.getElementById('modalClose');
  const modalTitle = document.getElementById('modalTitle');
  const modalPhoto = document.getElementById('modalPhoto');
  const modalContact = document.getElementById('modalContact');
  const modalSkills = document.getElementById('modalSkills');
  const modalMore = document.getElementById('modalMore');

  const cardsGrid = document.getElementById("cardsGrid");

  //This is new commetn
  // ✅ Google Sheet config
  const sheetID = "1b2_ybisiPt_uoRyjN3E0nqIL_qEIkMS8Dhhy4v-f5GU"; // put your sheet ID here
  const sheetName = "sis";      // tab name
  const url = `https://docs.google.com/spreadsheets/d/${sheetID}/gviz/tq?tqx=out:json&sheet=${sheetName}`;


  function convertDriveLink(link) {
    if (!link) return "";

  // Extract Google Drive file ID from: /file/d/<ID>/view
    const match = link.match(/\/d\/([a-zA-Z0-9_-]{25,})\//);
    if (match && match[1]) {
      return `https://drive.google.com/uc?export=view&id=${match[1]}`;
    }

    return link; // return original if it's already a direct image link
}


  // Fetch data from Google Sheets
  function fetchSheetData() {
    fetch(url)
      .then(res => res.text())
      .then(data => {
        const json = JSON.parse(data.substr(47).slice(0, -2));
        const rows = json.table.rows;

        cardsGrid.innerHTML = ""; // clear old content

        rows.forEach(row => {
          const [name, mobile, email, skills, more, photo] = row.c.map(c => c ? c.v : "");

          const card = document.createElement("article");
          card.className = "card student-card";
          card.dataset.name = name;
          card.dataset.mobile = mobile;
          card.dataset.email = email;
          card.dataset.skills = skills;
          card.dataset.more = more;

          const placeholder = "student-placeholder.png";
          const imgSrc = photo ? convertDriveLink(photo) : placeholder;
  

          card.innerHTML = `
            <img src="${imgSrc}" alt="${name}" class="student-photo"
              onerror="this.onerror=null; this.src='student-placeholder.png';" />

            <ul class="student-meta">
              <li><strong>Name:</strong> ${name}</li>
              <li><strong>Mobile:</strong> ${mobile}</li>
              <li><strong>Email:</strong> ${email}</li>
            </ul>
            <button type="button" class="btn view-more-btn" aria-haspopup="dialog">View More</button>
          `;


          cardsGrid.appendChild(card);
        });

        attachCardEvents(); // re-bind modal events
      });
  }

  // Modal logic (wrap in function so we can reuse)
  function attachCardEvents() {
    const viewButtons = document.querySelectorAll('.view-more-btn');
    viewButtons.forEach(btn => {
      btn.addEventListener('click', function () {
        const card = btn.closest('.student-card');
        if (!card) return;

        const name = card.dataset.name || 'Unknown';
        const mobile = card.dataset.mobile || 'N/A';
        const email = card.dataset.email || 'N/A';
        const skills = card.dataset.skills || '';
        const more = card.dataset.more || '';

        const imgEl = card.querySelector('.student-photo');
        const imgSrc = imgEl ? imgEl.getAttribute('src') : '';

        modalTitle.textContent = name;
        modalPhoto.src = imgSrc || 'student-placeholder.png';
        modalPhoto.onerror = () => { modalPhoto.src = 'student-placeholder.png'; };
        modalPhoto.alt = name;
        modalContact.innerHTML = `<strong>Contact:</strong> ${mobile} • ${email}`;

        modalSkills.innerHTML = '';
        if (skills.trim() !== '') {
          skills.split(',').forEach(skill => {
            const pill = document.createElement('span');
            pill.className = 'skill-pill';
            pill.textContent = skill.trim();
            modalSkills.appendChild(pill);
          });
        } else {
          modalSkills.textContent = 'No skills listed';
        }

        modalMore.innerHTML = `<strong>More:</strong> ${more}`;
        openModal();
      });
    });
  }

  function openModal() {
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    modalClose.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  modalBackdrop.addEventListener('click', closeModal);
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

   // ✅ Load data on page load
  fetchSheetData();

  // Optional: refresh every 30s for live updates
  setInterval(fetchSheetData, 30000);

// ✅ Print student details (resume style)
const printBtn = document.getElementById('printBtn');
const printArea = document.getElementById('printArea');

if (printBtn) {
  printBtn.addEventListener('click', function () {
    // Collect details from modal elements
    const name = document.getElementById('modalTitle').textContent;
    const photo = document.getElementById('modalPhoto').src;
    const contact = document.getElementById('modalContact').innerHTML;
    const skills = document.getElementById('modalSkills').innerHTML;
    const more = document.getElementById('modalMore').innerHTML;

    const win = window.open('', '', 'height=900,width=700');
    win.document.write('<html><head><title>Student Resume</title>');
    win.document.write(`
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
        .resume-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #333;
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .resume-header h2 {
          margin: 0;
          font-size: 24px;
          color: #0a3d62;
        }
        .resume-header img {
          width: 120px;
          height: 120px;
          object-fit: cover;
          border-radius: 10px;
          border: 3px solid #0a3d62;
        }
        .section {
          margin-bottom: 15px;
        }
        .section h3 {
          margin: 0 0 8px;
          font-size: 18px;
          color: #07406f;
          border-bottom: 1px solid #ccc;
          display: inline-block;
        }
        p { font-size: 15px; margin: 5px 0; }
        .skill-pill {
          display: inline-block;
          background: #007bff; 
          color: white; 
          padding: 5px 10px; 
          border-radius: 20px; 
          margin: 3px;
          font-size: 14px;
        }
        @page { size: A4; margin: 20mm; }
      </style>
    `);
    win.document.write('</head><body>');

    // ✅ Resume-style layout
    win.document.write(`
      <div class="resume-header">
        <h2>${name}</h2>
        <img src="${photo}" alt="${name}">
      </div>

      <div class="section">
        <h3>Contact</h3>
        <p>${contact}</p>
      </div>

      <div class="section">
        <h3>Skills</h3>
        <p>${skills}</p>
      </div>

      <div class="section">
        <h3>More Information</h3>
        <p>${more}</p>
      </div>
    `);

    win.document.write('</body></html>');
    win.document.close();

    win.onload = function () {
      win.print();
    };
  });
}

// ✅ Print ALL students (one row per student, no skills, no more info)
const printAllBtn = document.getElementById('printAllBtn');

if (printAllBtn) {
  printAllBtn.addEventListener('click', function () {
    const allCards = document.querySelectorAll('.student-card');

    if (allCards.length === 0) {
      alert("No student data available to print!");
      return;
    }

    const win = window.open('', '', 'height=1000,width=800');
    win.document.write('<html><head><title>All Students</title>');
    win.document.write(`
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h2 { text-align: center; margin-bottom: 20px; color: #0a3d62; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ccc; padding: 8px; font-size: 14px; text-align: left; }
        th { background: #f2f2f2; }
        tr:nth-child(even) { background: #fafafa; }
        @page { size: A4; margin: 15mm; }
      </style>
    `);
    win.document.write('</head><body>');
    win.document.write('<h2>All Students Information</h2>');
    win.document.write('<table>');
    win.document.write('<tr><th>Name</th><th>Mobile</th><th>Email</th></tr>');

    // ✅ Loop through all student cards and add rows
    allCards.forEach(card => {
      const name = card.dataset.name || 'Unknown';
      const mobile = card.dataset.mobile || 'N/A';
      const email = card.dataset.email || 'N/A';

      win.document.write(`
        <tr>
          <td>${name}</td>
          <td>${mobile}</td>
          <td>${email}</td>
        </tr>
      `);
    });

    win.document.write('</table></body></html>');
    win.document.close();

    win.onload = function () {
      win.print();
    };
  });
}


}); 

