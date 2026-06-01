console.log('Signup script loaded');

document.getElementById('signup-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  try {
    console.log('Registering user:', { name, email, password });
    await window.api.registerUser({ name, email, password });
    console.log('User registered successfully');
    alert('Inscription réussie! Veuillez vous connecter.');
    localStorage.setItem('userEmail', email); // Store email in localStorage
    console.log('Redirecting to login.html');
    window.location.href = 'login.html';
  } catch (error) {
    console.error('Registration failed:', error);
    alert('Échec de l\'inscription: ' + error.message);
  }
});