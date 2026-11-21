import { test, expect } from '@playwright/test';
import { apiRequest, exchangeCustomToken, signUpUi, uniqueName } from './helpers';

test.describe.serial('HussleMatch marketplace flows', () => {
  test('sign up and complete onboarding', async ({ page }) => {
    await signUpUi(page, 'client');
    await expect(page.getByText('Welcome back')).toBeVisible();
  });

  test('client posts a job', async ({ page }) => {
    const result = await signUpUi(page, 'client');
    await page.getByRole('link', { name: 'Post Job' }).click();

    const title = uniqueName('E2E Job');
    await page.getByLabel('Job Title').fill(title);
    await page.getByLabel('Job Description').fill('Build an end-to-end Playwright test marketplace flow.');
    await page.getByLabel('Budget (ZAR)').fill('2500');
    await page.getByLabel('Payment Type').selectOption('fixed');
    await page.getByPlaceholder('City (optional)').fill('Johannesburg');
    await page.getByLabel('Category').fill('Testing');
    await page.getByRole('button', { name: 'Post Job', exact: true }).click();

    await expect(page.getByText('Job Posted', { exact: true })).toBeVisible();
  });

  test('freelancer can apply to a posted job', async ({ browser }) => {
    const clientContext = await browser.newContext();
    const freelancerContext = await browser.newContext();
    const clientPage = await clientContext.newPage();
    const freelancerPage = await freelancerContext.newPage();

    await signUpUi(clientPage, 'client');
    await clientPage.getByRole('link', { name: 'Post Job' }).click();
    const title = uniqueName('E2E Apply Job');
    await clientPage.getByLabel('Job Title').fill(title);
    await clientPage.getByLabel('Job Description').fill('Freelancer application flow test.');
    await clientPage.getByLabel('Budget (ZAR)').fill('1800');
    await clientPage.getByLabel('Category').fill('Development');
    await clientPage.getByRole('button', { name: 'Post Job', exact: true }).click();
    await expect(clientPage.getByText('Job Posted', { exact: true })).toBeVisible();

    await signUpUi(freelancerPage, 'freelancer');
    await freelancerPage.getByRole('link', { name: 'Find a Hustle' }).click();
    await freelancerPage.getByPlaceholder('Search by title, category, skill or location').fill(title);
    await freelancerPage.getByRole('button', { name: 'Apply', exact: true }).first().click();

    await expect(freelancerPage).toHaveURL(/\/apply\?jobId=/);
    await freelancerPage.getByLabel('Cover letter').fill('I can complete this marketplace test.');
    await freelancerPage.getByLabel('Proposed rate (ZAR)').fill('1700');
    await freelancerPage.getByRole('button', { name: 'Submit application', exact: true }).click();
    await expect(freelancerPage.getByText('Your application has been submitted.', { exact: true })).toBeVisible();

    await clientContext.close();
    await freelancerContext.close();
  });

  test('message flow receives and lists a message', async ({ browser, request }) => {
    const clientContext = await browser.newContext();
    const freelancerContext = await browser.newContext();
    const clientPage = await clientContext.newPage();
    const freelancerPage = await freelancerContext.newPage();

    const clientSignup = await signUpUi(clientPage, 'client');
    const freelancerSignup = await signUpUi(freelancerPage, 'freelancer');
    const clientAuth = await exchangeCustomToken(clientSignup.customToken);
    const freelancerAuth = await exchangeCustomToken(freelancerSignup.customToken);

    await clientPage.getByRole('link', { name: 'Post Job' }).click();
    const title = uniqueName('E2E Message Job');
    await clientPage.getByLabel('Job Title').fill(title);
    await clientPage.getByLabel('Job Description').fill('A job used to verify message threads.');
    await clientPage.getByLabel('Budget (ZAR)').fill('2000');
    await clientPage.getByLabel('Category').fill('Support');
    await clientPage.getByRole('button', { name: 'Post Job', exact: true }).click();
    await expect(clientPage.getByText('Job Posted', { exact: true })).toBeVisible();

    await freelancerPage.getByRole('link', { name: 'Find a Hustle' }).click();
    await freelancerPage.getByPlaceholder('Search by title, category, skill or location').fill(title);
    await freelancerPage.getByRole('button', { name: 'Apply', exact: true }).first().click();
    await freelancerPage.getByLabel('Cover letter').fill('Ready to discuss this job.');
    await freelancerPage.getByLabel('Proposed rate (ZAR)').fill('1900');
    await freelancerPage.getByRole('button', { name: 'Submit application', exact: true }).click();

    const jobs = await apiRequest<{ items: Array<{ _id: string; title: string; userId: string }> }>(
      request, 'GET', '/jobs/mine', clientAuth.idToken,
    );
    const job = jobs.items.find((item) => item.title === title);
    expect(job).toBeTruthy();

    const applications = await apiRequest<{ applications: Array<{ _id: string; job_id: string }> }>(
      request, 'GET', '/applications/mine', freelancerAuth.idToken,
    );
    const application = applications.applications.find((item) => item.job_id === job!._id);
    expect(application).toBeTruthy();

    await apiRequest(request, 'POST', '/messages', freelancerAuth.idToken, {
      job_id: job!._id,
      recipient_id: job!.userId,
      body: 'Hello from the Playwright freelancer.',
    });

    await freelancerPage.getByRole('link', { name: 'Messages' }).click();
    await expect(freelancerPage.getByText('Hello from the Playwright freelancer.', { exact: true })).toBeVisible();

    await clientContext.close();
    await freelancerContext.close();
  });

  test('Paystack test checkout can be initialized', async ({ browser, request }) => {
    const clientContext = await browser.newContext();
    const freelancerContext = await browser.newContext();
    const clientPage = await clientContext.newPage();
    const freelancerPage = await freelancerContext.newPage();

    const clientSignup = await signUpUi(clientPage, 'client');
    const freelancerSignup = await signUpUi(freelancerPage, 'freelancer');
    const clientAuth = await exchangeCustomToken(clientSignup.customToken);
    const freelancerAuth = await exchangeCustomToken(freelancerSignup.customToken);

    await clientPage.getByRole('link', { name: 'Post Job' }).click();
    const title = uniqueName('E2E Pay Job');
    await clientPage.getByLabel('Job Title').fill(title);
    await clientPage.getByLabel('Job Description').fill('A job used to verify Paystack test checkout.');
    await clientPage.getByLabel('Budget (ZAR)').fill('100');
    await clientPage.getByLabel('Category').fill('Payments');
    await clientPage.getByRole('button', { name: 'Post Job', exact: true }).click();

    await freelancerPage.getByRole('link', { name: 'Find a Hustle' }).click();
    await freelancerPage.getByPlaceholder('Search by title, category, skill or location').fill(title);
    await freelancerPage.getByRole('button', { name: 'Apply', exact: true }).first().click();
    await freelancerPage.getByLabel('Cover letter').fill('Ready for payment testing.');
    await freelancerPage.getByLabel('Proposed rate (ZAR)').fill('100');
    await freelancerPage.getByRole('button', { name: 'Submit application', exact: true }).click();

    const jobs = await apiRequest<{ items: Array<{ _id: string; title: string }> }>(
      request, 'GET', '/jobs/mine', clientAuth.idToken,
    );
    const job = jobs.items.find((item) => item.title === title);
    expect(job).toBeTruthy();

    const applications = await apiRequest<{ applications: Array<{ _id: string; job_id: string }> }>(
      request, 'GET', '/applications/mine', freelancerAuth.idToken,
    );
    const application = applications.applications.find((item) => item.job_id === job!._id);
    expect(application).toBeTruthy();

    await apiRequest(request, 'PUT', `/applications/${application!._id}`, clientAuth.idToken, { status: 'accepted' });

    const transaction = await apiRequest<{ _id: string }>(
      request, 'POST', '/transactions', clientAuth.idToken,
      { job_id: job!._id, payment_method: 'card' },
    );

    const initialized = await apiRequest<{ authorization_url: string; reference: string }>(
      request,
      'POST',
      `/transactions/${transaction._id}/paystack/initialize`,
      clientAuth.idToken,
    );
    expect(initialized.authorization_url).toContain('https://');
    expect(initialized.reference).toMatch(/^hm_/);

    await clientPage.goto(`/payment?jobId=${job!._id}`);
    await clientPage.route('**checkout.paystack.com/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body><h1>Paystack Test Checkout</h1></body></html>',
      }),
    );

    await clientContext.close();
    await freelancerContext.close();
  });

  test('client can submit a review for a completed job', async ({ browser, request }) => {
    const clientContext = await browser.newContext();
    const freelancerContext = await browser.newContext();
    const clientPage = await clientContext.newPage();
    const freelancerPage = await freelancerContext.newPage();

    const clientSignup = await signUpUi(clientPage, 'client');
    const freelancerSignup = await signUpUi(freelancerPage, 'freelancer');
    const clientAuth = await exchangeCustomToken(clientSignup.customToken);
    const freelancerAuth = await exchangeCustomToken(freelancerSignup.customToken);

    await clientPage.getByRole('link', { name: 'Post Job' }).click();
    const title = uniqueName('E2E Review Job');
    await clientPage.getByLabel('Job Title').fill(title);
    await clientPage.getByLabel('Job Description').fill('A job used to verify review submission.');
    await clientPage.getByLabel('Budget (ZAR)').fill('1200');
    await clientPage.getByLabel('Category').fill('QA');
    await clientPage.getByRole('button', { name: 'Post Job', exact: true }).click();

    await freelancerPage.getByRole('link', { name: 'Find a Hustle' }).click();
    await freelancerPage.getByPlaceholder('Search by title, category, skill or location').fill(title);
    await freelancerPage.getByRole('button', { name: 'Apply', exact: true }).first().click();
    await freelancerPage.getByLabel('Cover letter').fill('Ready to complete this review test.');
    await freelancerPage.getByLabel('Proposed rate (ZAR)').fill('1200');
    await freelancerPage.getByRole('button', { name: 'Submit application', exact: true }).click();

    const jobs = await apiRequest<{ items: Array<{ _id: string; title: string }> }>(
      request, 'GET', '/jobs/mine', clientAuth.idToken,
    );
    const job = jobs.items.find((item) => item.title === title);
    expect(job).toBeTruthy();

    const applications = await apiRequest<{ applications: Array<{ _id: string; job_id: string }> }>(
      request, 'GET', '/applications/mine', freelancerAuth.idToken,
    );
    const application = applications.applications.find((item) => item.job_id === job!._id);
    expect(application).toBeTruthy();

    await apiRequest(request, 'PUT', `/applications/${application!._id}`, clientAuth.idToken, { status: 'accepted' });
    await apiRequest(request, 'PUT', `/jobs/${job!._id}/transition`, clientAuth.idToken, { to: 'completed' });

    await clientPage.goto('/reviews');
    await clientPage.getByLabel('Job ID').fill(job!._id);
    await clientPage.getByRole('radio').first().click();
    await clientPage.getByLabel('Comment (optional)').fill('Excellent Playwright end-to-end result.');
    await clientPage.getByRole('button', { name: 'Submit review', exact: true }).click();
    await expect(clientPage.getByText('Excellent Playwright end-to-end result.', { exact: true })).toBeVisible();

    await clientContext.close();
    await freelancerContext.close();
  });
});
