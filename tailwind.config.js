 /** @type {import('tailwindcss').Config} */
 module.exports = {
   content: ['index.html', 'app.js', 'data.js', 'theme.js'],
   theme: {
     extend: {
       fontFamily: {
         inter: ['Inter', 'sans-serif'],
       },
     },
   },
   plugins: [],
 };
