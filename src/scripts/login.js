document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form'); // Ensure the form ID is 'login-form'
  const errorMessage = document.getElementById('error-message');

  if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      // Clear previous error message
      errorMessage.style.display = 'none';
      errorMessage.textContent = '';

      console.log('Tentative de connexion avec l\'email:', email);
      window.api.loginUser({ email, password }).then((user) => { // Ensure the API call is correct
        if (user) {
          console.log('Connexion réussie:', user);
          localStorage.setItem('userEmail', user.email); // Store the logged-in user's email
          window.location.href = 'main.html'; // Redirect to the main page
        } else {
          console.error('Email ou mot de passe invalide');
          errorMessage.textContent = 'Email ou mot de passe invalide';
          errorMessage.style.display = 'block';
        }
      }).catch((err) => {
        console.error('Échec de la connexion:', err);
        errorMessage.textContent = 'Email ou mot de passe invalide';
        errorMessage.style.display = 'block';
      });
    });
  }
});