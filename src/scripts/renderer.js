// renderer.js
console.log('Renderer script loaded');

document.addEventListener('DOMContentLoaded', () => {
  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const userData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
      };
      window.api.registerUser(userData).then(() => {
        console.log('User registered successfully');
      }).catch((err) => {
        console.error('Failed to register user:', err);
      });
    });
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const credentials = {
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
      };
      window.api.loginUser(credentials).then((user) => {
        if (user) {
          console.log('User logged in successfully:', user);
          localStorage.setItem('userEmail', user.email); // Store the logged-in user's email
        } else {
          console.log('Invalid credentials');
        }
      }).catch((err) => {
        console.error('Failed to login:', err);
      });
    });
  }

  const internForm = document.getElementById('internForm');
  if (internForm) {
    internForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      // Ensure the nom field is not empty
      const nom = document.getElementById('nom').value;
      if (!nom) {
        alert('Le champ "nom" est requis.');
        return;
      }

      // Handle sujet_projet field
      const sujetProjetInput = document.getElementById('sujet_projet');
      const sujet_projet = sujetProjetInput.disabled ? '-' : sujetProjetInput.value;

      const internData = {
        nom: nom,
        date_naissance: document.getElementById('date_naissance').value,
        cin: document.getElementById('cin').value,
        date_delivrance: document.getElementById('date_delivrance').value,
        adresse: document.getElementById('adresse').value,
        etablissement: document.querySelector('input[name="etablissement"]:checked').value,
        nom_etablissement: document.getElementById('nom_etablissement').value,
        typeStage: document.getElementById('typeStage').value,
        date_debut: document.getElementById('date_debut').value,
        date_fin: document.getElementById('date_fin').value,
        sujet_projet: sujet_projet,
        encadreur: document.getElementById('encadreur').value,
        direction: document.getElementById('direction').value,
        copie_cin: document.getElementById('copie_cin').files[0],
        lettre_affectation: document.getElementById('lettre_affectation').files[0],
        demande_stage: document.getElementById('demande_stage').files[0]
      };

      // Save file paths
      internData.copie_cin = document.getElementById('copie_cin').files[0]?.path.replace(/\\/g, '\\\\') || '';
      internData.lettre_affectation = document.getElementById('lettre_affectation').files[0]?.path.replace(/\\/g, '\\\\') || '';
      internData.demande_stage = document.getElementById('demande_stage').files[0]?.path.replace(/\\/g, '\\\\') || '';

      const email = localStorage.getItem('userEmail');
      if (!email) {
        console.error('User email is not found in localStorage');
        alert('L\'email de l\'utilisateur n\'est pas trouvé. Veuillez vous reconnecter.');
        return;
      }

      try {
        console.log('Sending data to main process:', { email, internData });
        const response = await window.api.addIntern({ email, internData });
        console.log('Response received:', response);
        if (response.success) {
          alert('Stagiaire ajouté avec succès');
          window.location.href = 'list.html';
        } else {
          alert(`Échec de l'ajout du stagiaire: ${response.error}`);
        }
      } catch (err) {
        console.error('Erreur lors de l\'ajout du stagiaire:', err);
        alert(`Échec de l'ajout du stagiaire: ${err.message}`);
      }
    });
  }

  const searchForm = document.getElementById('search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const cin = document.getElementById('search-cin').value;
      const userEmail = localStorage.getItem('userEmail'); // Retrieve the logged-in user's email
      window.api.getInterns(userEmail).then((interns) => {
        console.log('Interns retrieved successfully:', interns);
        // Display the interns in the UI
        const internList = document.getElementById('intern-list');
        internList.innerHTML = '';
        interns
          .filter(intern => intern.cin.includes(cin))
          .forEach((intern) => {
            const listItem = document.createElement('li');
            listItem.textContent = `${intern.nom} - ${intern.cin}`;
            internList.appendChild(listItem);
          });
      }).catch((err) => {
        console.error('Failed to retrieve interns:', err);
      });
    });
  }
});