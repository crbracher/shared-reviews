# SharedReviews

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.0.0.

Once you have it working and loaded as an extension, check out the USER_GUIDE.md.

## Notice

This is not an officially supported Google product. This project is not
eligible for the [Google Open Source Software Vulnerability Rewards
Program](https://bughunters.google.com/open-source-security).

## Notice

This project is intended for demonstration purposes only. It is not
intended for use in a production environment.

## Development server

there is no development server since we are producing files for a chrome extension which are loaded into the browser.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Install

Follow [directions](https://angular.dev/tools/cli/setup-local) given in Angular Docs for setting up the local environment and workspace.

When installing angular, use:

`npm install -g @angular/cli@19.0.0`

since this build is specific to that version of angular.

## Building

Do not directly use "ng" calls to build the project as we need to generate the 
sidepanel.html file from the built index.html file. The chrome extension has
two index files, one for coming in via the popup and the other for using the
sidebar. Instead run the commands listed here:

To build a product version of the project run:

```bash
npm run build
```

To build a devel version of the project which is easier to debug, run:

```bash
npm run builddev
```

To create an iterative build that updates the output as you make changes, run:
```bash
npm run watch
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Loading into the Chrome Browser

Follow the steps described [here](https://support.google.com/chrome/a/answer/2714278?hl=en#:~:text=Go%20to%20chrome://extensions,the%20app%20or%20extension%20folder) to load your unpacked extension in your local Chrome browser. Once you bring it up, you can debug the extension with the Chrome developer tool.

Once you have a version you are happy with, you can consider adding it to the [Chrome Web Store](https://support.google.com/chrome/a/answer/2714278?hl=en#).

## Dependencies

This extension uses rate-limited service calls in GCP to fetch content from the Google sheets pages
of the advisors you follow.

These calls primarially hide the API key used by the extension backend and also help keep track
of which of the tracked advisor sheets have been updated.

Note that your version of this extension can use your own backend which might be simpler than
leveraging Google sheets which has is pros and cons.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
