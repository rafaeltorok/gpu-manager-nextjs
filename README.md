# GPU Manager

## Table of Contents
- [About](#about)
- [Setup](#setup)
- [Usage](#usage)
- [API Requests](#api-requests)
- [Tests](#tests)
  - [API Integration tests](#api-integration-tests)
  - [Component tests](#component-tests)
  - [E2E tests](#e2e-tests)
- [Workflows](#workflows)


## About

GPU Manager is the home for your favorite graphics card's specifications. Built with Next.js, Mongoose and Tailwind CSS.

**Features:**

- Add and remove any card you want.
- Edit their specs directly inside of their data tables.
- Override their Boost and Memory Clock speeds to check the theoretical performance improvements.
- Compare any two cards' specs and performance.


### Screenshots

#### Desktop web UI

<div style="display: flex; gap: 1rem;">
  <img src="./img/gpu-manager-list-view.png" alt="GPU Manager cards list" width="400"/>
  <img src="./img/gpu-manager-data-view.png" alt="Full card information page" width="400"/>
  <img src="./img/gpu-manager-comparison-view.png" alt="Card comparison page" width="400"/>
</div>

#### Mobile web UI

<div style="display: flex; gap: 1rem;">
  <img src="./img/mobile-gpu-manager-list-view.png" alt="GPU Manager cards list on mobile" width="250"/>
  <img src="./img/mobile-gpu-manager-data-view.png" alt="Full card information page on mobile" width="250"/>
  <img src="./img/mobile-gpu-manager-comparison-view.png" alt="Card comparison page on mobile" width="250"/>
</div>


## Setup

- Install dependencies
  ```bash
  npm install
  ```

- Setup the `/gpu-manager/.env` file with the following variables
  ```conf
  MONGODB_URI=<your_mongodb_uri>
  TEST_MONGODB_URI=<test_mongodb_uri>
  E2E_MONGODB_URI=<e2e_testing_mongodb_uri>
  ```


## Usage

### Development mode

- Start the app (supports hot reload)
  ```bash
  npm run dev
  ```

- Web UI: http://localhost:3000

### Production mode

- Build the app
  ```bash
  npm run build
  ```

- Start the app
  ```bash
  npm run start
  ```

- Web UI: http://localhost:3000

### Test mode

**These modes uses the test databases from your `.env` file.**

- Test mode for integration tests
  ```bash
  npm run start:test

  #OR

  npm run dev:test
  ```

- Test mode for E2E testing
  ```bash
  npm run start:e2e

  #OR

  npm run dev:e2e
  ```


## API requests

### CRUD operations

- Fetch all available cards
  ```bash
  curl -X GET http://localhost:3000/api/gpus
  ```

- Fetch a single card by its id
  ```bash
  curl -X GET http://localhost:3000/api/gpus/<id>
  ```

- Add a new graphics card
  ```bash
  curl -X POST http://localhost:3000/api/gpus \
    -H "Content-type: application/json" \
    -d '{ "manufacturer": "NVIDIA", "gpuline": "GeForce", "model": "RTX 5090", \
          "cores": 21760, "tmus": 680, "rops": 176, "vram": 32, "bus": 512, \
          "memtype": "GDDR7", "baseclock": 2017, "boostclock": 2407, "memclock": 28 }'
  ```

- Update a graphics card data (one or more fields)
  ```bash
  curl -X PATCH http://localhost:3000/api/gpus/<id> \
    -H "Content-type: application/json" \
    -d '{ "model": "RTX 4090", "cores": 16384 }'
  ```

- Remove a graphics card from the database
  ```bash
  curl -X DELETE http://localhost:3000/api/gpus/<id>
  ```

### Testing mode

- **Use with caution**: reset the database data
  ```bash
  curl -X POST http://localhost:3000/api/tests/reset
  ```


## Tests

### API Integration tests

- Start the app in testing mode
  
  - With hot reloading
    ```bash
    npm run dev:test
    ```

  - Using the production build
    ```bash
    npm run build && npm run start:test
    ```

- Run **all** test suites
  ```bash
  npm run test -- ./tests/integration
  ```

- Run a **single** test suite
  ```bash
  npm run test -- ./tests/integration/get_route.test.ts
  ```

### Component tests

- Install dependencies
  ```bash
  npm ci
  ```

- Run the test suites
  ```bash
  npm run test -- ./components/__tests__
  ```

- (**OPTIONAL**) Get the current test coverage
  ```bash
  npm run coverage -- ./components
  ```

### E2E tests

- Install the Playwright dependencies
  ```bash
  npx playwright install
  ```

- Run the test suites in CLI mode
  ```bash
  npm run e2e
  ```

- Run in UI mode
  ```bash
  npm run e2e:ui
  ```


## Workflows

You can test the Github actions workflows locally by using the [act↗](https://github.com/nektos/act) tool.

- E2E Playwright workflow
  ```bash
  act push -W ./.github/workflows/playwright.yml -s E2E_MONGODB_URI="<your_mongodb_test_uri" --pull=false
  ```

- API Integration tests workflow
  ```bash
  act push -W ./.github/workflows/api-integration-tests.yml -s TEST_MONGODB_URI="<your_mongodb_test_uri" --pull=false
  ```

- Component tests workflow
  ```bash
  act push -W ./.github/workflows/component-tests.yml --pull=false
  ```
