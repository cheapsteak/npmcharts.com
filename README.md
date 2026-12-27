<a href="https://npmcharts.com" style="max-width: 200px; display: block;">
  <img src="./packages/frontend/src/assets/images/logo.svg" alt="npmcharts" width="200"/>
</a>

### Thanks and appreciation to

- npm for making their data available to hack on
- [Chromatic](https://www.chromaticqa.com/) for providing component screenshot testing
- [Embed.ly](https://embed.ly/) for bringing npmcharts embeds to Medium and Reddit
- All the open source projects that have linked their READMEs' download-count badges to npmcharts 🙏

### Instructions to set up project locally

1. Fork this repository.
2. Go to your forked copy of this repository. It will be here: `https://github.com/<your-github-username>/npmcharts.com`.
3. On your PC, open terminal and run: `git clone https://github.com/<your-github-username>/npmcharts.com.git`. A folder called `npmcharts.com` will be created.
4. Run `cd npmcharts.com` and then `yarn`.
5. Run `yarn dev`. You are all set! The project will be running on http://localhost:9001.

To work without access to npm, run `yarn dev:mock` instead. It serves the app with made-up download data on http://localhost:9002.

### Testing

- `yarn test` runs the unit tests.
- `yarn test:e2e` runs the browser tests. Run `yarn playwright install chromium` once to download the browser they need.

### Hidden features

A few things that might not be apparent just by looking at the site

- Charts can be embedded in Medium articles  

  <img src="./assets/medium.gif" width="500"/>

- Tweets of a chart should contain previews of the actual chart

  <img src="./assets/ttr.gif" width="300"/>

- Same with slack  

  <img src="./assets/slack.png" width="500"/>
