// Local preview only (the site itself has no build step). The published site holds a copy of the lesson page
// at /1/, /2/ ...; here those addresses are answered with the one page they are copied from.
export default {
  plugins: [{
    name: 'lesson-pages',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (/^\/\d+\/(\?.*)?$/.test(req.url)) req.url = '/lessons/lesson.html';
        next();
      });
    },
  }],
};
