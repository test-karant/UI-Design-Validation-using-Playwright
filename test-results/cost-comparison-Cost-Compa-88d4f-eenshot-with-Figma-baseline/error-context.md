# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cost-comparison.spec.ts >> Cost Comparison: Fractional Specialist vs. In-House Hire >> visual regression — compare live screenshot with Figma baseline
- Location: tests\e2e\cost-comparison.spec.ts:12:7

# Error details

```
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 5
Received:    15.777021100964763
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - link "Skip to content" [ref=e4] [cursor=pointer]:
      - /url: "#primary"
    - banner [ref=e5]:
      - generic [ref=e7]:
        - link [ref=e8] [cursor=pointer]:
          - /url: https://qapractical1.sitepreviews.dev/
        - link "Get Started" [ref=e9] [cursor=pointer]:
          - /url: /courses/become-agency-ai-certified/
          - text: Get Started
          - img [ref=e11]
    - generic [ref=e13]:
      - generic [ref=e18]:
        - heading "Hire A Fractional AI Adoption Specialist for Your Business" [level=1] [ref=e19]
        - paragraph [ref=e20]: Discover the smarter way to integrate AI into your operations— hiring a Fractional AI Adoption Specialist gives you the expertise you need without the overhead of a full-time hire.
        - link "Get Started" [ref=e21] [cursor=pointer]:
          - /url: /courses/become-agency-ai-certified/
          - text: Get Started
          - img [ref=e23]
      - generic [ref=e26]:
        - generic [ref=e27]:
          - heading "Why Choose a Fractional AI Consultant?" [level=2] [ref=e28]
          - paragraph [ref=e29]: "Artificial Intelligence is essential in today’s business landscape, but the journey to implementation often comes with hurdles:"
        - generic [ref=e30]:
          - generic [ref=e35]:
            - heading "Prohibitive Costs" [level=3] [ref=e36]
            - paragraph [ref=e37]: Building an in-house team means hefty salaries, benefits, and training expenses.
          - generic [ref=e42]:
            - heading "Specialized Expertiss" [level=3] [ref=e43]
            - paragraph [ref=e44]: The complexity of AI can be daunting without seasoned professionals.
          - generic [ref=e49]:
            - heading "Missed Growth Opportunities" [level=3] [ref=e50]
            - paragraph [ref=e51]: Falling behind competitors leveraging AI for innovation can impact your bottom line.
        - paragraph [ref=e53]: We make AI integration accessible by helping you find the best remote AI Consultant pre-vetted, enabling you to unlock its full potential without the financial strain.
      - generic [ref=e55]:
        - generic:
          - img "help-your-business-thrive-pattern"
        - generic [ref=e56]:
          - generic [ref=e57]:
            - heading "How Your AI Consultant Help Your Business Thrive" [level=2] [ref=e58]
            - paragraph [ref=e59]: "When you hire through our agency, you gain access to specialists who:"
          - generic [ref=e62]:
            - generic [ref=e64]:
              - img "Check SVG" [ref=e65]
              - heading "Evaluate Opportunities" [level=3] [ref=e66]
              - paragraph [ref=e67]: Conduct comprehensive analyses to identify where AI can deliver the most value.
            - generic [ref=e69]:
              - img "Check SVG" [ref=e70]
              - heading "Develop Custom Strategies" [level=3] [ref=e71]
              - paragraph [ref=e72]: Create actionable plans tailored to your unique objectives.
            - generic [ref=e74]:
              - img "Check SVG" [ref=e75]
              - heading "Implement AI Systems" [level=3] [ref=e76]
              - paragraph [ref=e77]: Oversee integration of AI tools to enhance operational workflows.
            - generic [ref=e79]:
              - img "Check SVG" [ref=e80]
              - heading "Automate Processes" [level=3] [ref=e81]
              - paragraph [ref=e82]: Streamline repetitive tasks, boosting efficiency across teams.
            - generic [ref=e84]:
              - img "Check SVG" [ref=e85]
              - heading "Train Your Team" [level=3] [ref=e86]
              - paragraph [ref=e87]: Equip your workforce with the knowledge to leverage AI effectively.
      - generic [ref=e89]:
        - heading "The Benefits of hiring from Fractional AI Consultant" [level=2] [ref=e91]
        - generic [ref=e92]:
          - generic [ref=e95]:
            - heading "Affordable Expertise" [level=3] [ref=e96]
            - paragraph [ref=e97]: Access world-class AI consultants starting at $3,199/month for part time or $5,999/month for full time resource. Compared to the average $150,000 annual salary of a full-time hire, this model offers unparalleled savings without compromising quality.
          - generic [ref=e100]:
            - heading "Seamless Integration" [level=3] [ref=e101]
            - paragraph [ref=e102]: Our consultants work as part of your team, providing insights and solutions that align with your business goals. No onboarding delays or training requirements—just immediate value.
          - generic [ref=e105]:
            - heading "Simplified Hiring Process" [level=3] [ref=e106]
            - paragraph [ref=e107]: We eliminate the hassle of recruitment, offering ready-to-go specialists who understand the demands of your industry.
          - generic [ref=e110]:
            - heading "Scalable Solutions" [level=3] [ref=e111]
            - paragraph [ref=e112]: Whether you’re a startup or scaling enterprise, our services adapt to your needs, growing with your business.
      - generic [ref=e114]:
        - 'heading "Cost Comparison: Fractional Specialist vs. In-House Hire" [level=2] [ref=e116]'
        - generic [ref=e117]:
          - generic:
            - img "V/S"
          - generic [ref=e119]:
            - heading "Fractional Specialist" [level=3] [ref=e121]
            - generic [ref=e122]:
              - generic [ref=e123]:
                - heading "Part time talent" [level=4] [ref=e124]
                - generic [ref=e125]:
                  - generic [ref=e126]: Starting at
                  - text: $3,199
                  - generic [ref=e127]: /month
              - generic [ref=e128]:
                - heading "Full time talent" [level=4] [ref=e129]
                - generic [ref=e130]:
                  - generic [ref=e131]: Starting at
                  - text: $5,999
                  - generic [ref=e132]: /mnoth
          - generic [ref=e134]:
            - heading "In-House Hire" [level=3] [ref=e136]
            - generic [ref=e137]:
              - generic [ref=e138]:
                - text: $150,000
                - generic [ref=e139]: /year
              - generic [ref=e140]:
                - heading "Average Salary" [level=4] [ref=e142]
                - heading "Onboarding" [level=4] [ref=e144]
                - heading "Training Costs" [level=4] [ref=e146]
        - 'heading "Savings: Up to 70% in costs without compromising expertise or results." [level=3] [ref=e149]'
      - generic [ref=e152]:
        - generic [ref=e153]:
          - heading "At Fractional AI Consultant, we make hiring AI consultants accessible and affordable:" [level=2] [ref=e154]
          - link "Get Started" [ref=e155] [cursor=pointer]:
            - /url: /courses/become-agency-ai-certified/
            - text: Get Started
            - img [ref=e157]
        - generic [ref=e159]:
          - generic [ref=e162]:
            - heading "Expert AI Consultants" [level=3] [ref=e163]
            - paragraph [ref=e164]: Gain access to seasoned AI professionals who integrate seamlessly with your team.
          - generic [ref=e167]:
            - heading "Cost-Effective Plans" [level=3] [ref=e168]
            - paragraph [ref=e169]: Hire part-time AI consultants starting at just $3,199/month—a fraction of the cost of full-time hires.
          - generic [ref=e172]:
            - heading "White-Label Options" [level=3] [ref=e173]
            - paragraph [ref=e174]: Offer our AI expertise to your clients under your brand.
          - generic [ref=e177]:
            - heading "Comprehensive Services" [level=3] [ref=e178]
            - paragraph [ref=e179]: From readiness assessments to implementation and ongoing support, we cover all your AI needs.
      - generic [ref=e181]:
        - heading "What Agencies Do with AI Consultants After Hiring Them" [level=2] [ref=e183]
        - generic [ref=e184]:
          - generic [ref=e186]:
            - generic [ref=e187]:
              - generic [ref=e188]: Month
              - text: 1-2
            - heading "AI Readiness Assessment" [level=3] [ref=e190]
            - generic [ref=e191]:
              - generic [ref=e192]:
                - img "Check SVG" [ref=e193]
                - text: Evaluate your current systems, processes, and data capabilities.
              - generic [ref=e194]:
                - img "Check SVG" [ref=e195]
                - text: Identify strengths and areas for improvement, focusing on data maturity, technology infrastructure, and team skills.
          - generic [ref=e197]:
            - generic [ref=e198]:
              - generic [ref=e199]: Month
              - text: "3"
            - heading "AI Strategy Development" [level=3] [ref=e201]
            - generic [ref=e202]:
              - generic [ref=e203]:
                - img "Check SVG" [ref=e204]
                - text: Develop a customized AI strategy based on the readiness assessment.
              - generic [ref=e205]:
                - img "Check SVG" [ref=e206]
                - text: Outline governance, change management, and talent development plans to ensure a comprehensive approach.
          - generic [ref=e208]:
            - generic [ref=e209]:
              - generic [ref=e210]: Month
              - text: "4"
            - heading "AI Education" [level=3] [ref=e212]
            - generic [ref=e213]:
              - generic [ref=e214]:
                - img "Check SVG" [ref=e215]
                - text: Deliver tailored training sessions to prepare your team for AI integration.
              - generic [ref=e216]:
                - img "Check SVG" [ref=e217]
                - text: Build confidence and knowledge, ensuring your team is equipped to work with AI systems effectively.
          - generic [ref=e219]:
            - generic [ref=e220]:
              - generic [ref=e221]: Month
              - text: 5-6
            - heading "AI Implementation" [level=3] [ref=e223]
            - generic [ref=e224]:
              - generic [ref=e225]:
                - img "Check SVG" [ref=e226]
                - text: Systematically integrate AI tools into your operations with minimal disruption.
              - generic [ref=e227]:
                - img "Check SVG" [ref=e228]
                - text: Optimize the performance of AI systems to align with business objectives.
              - generic [ref=e229]:
                - img "Check SVG" [ref=e230]
                - text: Begin automating processes to enhance efficiency and free up resources.
          - generic [ref=e232]:
            - generic [ref=e233]:
              - generic [ref=e234]: Month
              - text: "7"
            - heading "Post-Integration Support" [level=3] [ref=e236]
            - generic [ref=e237]:
              - generic [ref=e238]:
                - img "Check SVG" [ref=e239]
                - text: Provide ongoing training and updates to keep your team ahead of the curve.
              - generic [ref=e240]:
                - img "Check SVG" [ref=e241]
                - text: Introduce enhancements to AI tools as new advancements emerge, ensuring long-term adaptability and success.
      - generic [ref=e243]:
        - heading "Why hire from Fractional AI Consultant?" [level=2] [ref=e245]
        - generic [ref=e246]:
          - generic [ref=e249]:
            - heading "Expert Talent Pool" [level=3] [ref=e250]:
              - text: Expert
              - text: Talent Pool
            - generic [ref=e251]: We source top-tier AI consultants from around the globe, ensuring your business receives unmatched expertise.
          - generic [ref=e254]:
            - heading "Transparent Pricing" [level=3] [ref=e255]:
              - text: Transparent
              - text: Pricing
            - generic [ref=e256]: Our fixed-cost model keeps budgeting simple, with no hidden fees or unexpected charges.
          - generic [ref=e259]:
            - heading "Top remote talent, guaranteed" [level=3] [ref=e260]:
              - text: Top remote talent,
              - text: guaranteed
            - generic [ref=e261]: Lorem Ipsum has been the industry's standard dummy text ever since the 1500s Lorem Ipsum has been the industry's standard.
          - generic [ref=e264]:
            - heading "White-Label Opportunities" [level=3] [ref=e265]:
              - text: White-Label
              - text: Opportunities
            - generic [ref=e266]: Looking to offer AI services to your clients? Our consultants can operate under your brand, extending your service capabilities.
      - generic [ref=e269]:
        - heading "What to Expect When You Work with Us" [level=2] [ref=e271]
        - generic [ref=e273]:
          - generic [ref=e274]:
            - generic [ref=e275]: Step 1
            - heading "Check SVG Book a Call" [level=3] [ref=e276]:
              - img "Check SVG" [ref=e277]
              - text: Book a Call
            - generic [ref=e278]: Share your AI goals with us by booking a call. Our team will connect with you to understand your specific AI business needs and objectives.
          - generic [ref=e279]:
            - generic [ref=e280]: Step 2
            - heading "Check SVG We Match the Perfect Talent" [level=3] [ref=e281]:
              - img "Check SVG" [ref=e282]
              - text: We Match the Perfect Talent
            - generic [ref=e283]: Based on your business requirements, we match you with an ideal AI consultant who has relevant experience in your industry. Our team conducts thorough interviews and screenings to ensure the best fit.
          - generic [ref=e284]:
            - generic [ref=e285]: Step 3
            - heading "Check SVG Onboarding Call" [level=3] [ref=e286]:
              - img "Check SVG" [ref=e287]
              - text: Onboarding Call
            - generic [ref=e288]: We facilitate an onboarding call to introduce your new team member and assist with setting them up for a seamless transition into your team.
          - generic [ref=e289]:
            - generic [ref=e290]: Step 4
            - heading "Check SVG Ongoing Support" [level=3] [ref=e291]:
              - img "Check SVG" [ref=e292]
              - text: Ongoing Support
            - generic [ref=e293]: A dedicated account manager will regularly check in with you to ensure satisfaction with your new hire and address any evolving needs.
      - generic [ref=e295]:
        - heading "Frequently Asked Questions" [level=2] [ref=e297]
        - generic [ref=e298]:
          - heading "How quickly can we expect results after hiring an AI consultant?" [level=3] [ref=e301] [cursor=pointer]:
            - text: How quickly can we expect results after hiring an AI consultant?
            - img [ref=e303]
          - generic [ref=e305]:
            - heading "Do we retain ownership of the AI tools and strategies developed?" [level=3] [ref=e307] [cursor=pointer]:
              - text: Do we retain ownership of the AI tools and strategies developed?
              - img [ref=e309]
            - paragraph [ref=e312]: Yes, all tools, strategies, and implementations developed by our consultants are fully owned by your business. We ensure that you have complete control and access to the solutions provided.
          - heading "What industries do your AI consultants specialize in?" [level=3] [ref=e315] [cursor=pointer]:
            - text: What industries do your AI consultants specialize in?
            - img [ref=e317]
          - heading "Can we adjust the scope of the consultant’s work during the contract?" [level=3] [ref=e321] [cursor=pointer]:
            - text: Can we adjust the scope of the consultant’s work during the contract?
            - img [ref=e323]
          - heading "How do you ensure the confidentiality of our business data?" [level=3] [ref=e327] [cursor=pointer]:
            - text: How do you ensure the confidentiality of our business data?
            - img [ref=e329]
          - heading "Will an external consultant understand my business?" [level=3] [ref=e333] [cursor=pointer]:
            - text: Will an external consultant understand my business?
            - img [ref=e335]
          - heading "Does outsourcing mean sacrificing quality?" [level=3] [ref=e339] [cursor=pointer]:
            - text: Does outsourcing mean sacrificing quality?
            - img [ref=e341]
          - heading "Is AI too complex for my business?" [level=3] [ref=e345] [cursor=pointer]:
            - text: Is AI too complex for my business?
            - img [ref=e347]
      - generic [ref=e349]:
        - generic:
          - img "get-started"
        - generic [ref=e352]:
          - heading "Ready to Get Started?" [level=2] [ref=e353]
          - paragraph [ref=e354]: "This consultation is for businesses determined to integrate AI into their operations and ready to take action. To ensure success, we ask that you:"
          - generic [ref=e355]:
            - generic [ref=e356]:
              - img "Check SVG" [ref=e357]
              - heading "Have clear AI goals and the willingness to adapt your processes and systems." [level=5] [ref=e358]
            - generic [ref=e359]:
              - img "Check SVG" [ref=e360]
              - heading "Be prepared to take actionable steps towards implementing AI solutions." [level=5] [ref=e361]
            - generic [ref=e362]:
              - img "Check SVG" [ref=e363]
              - heading "Embrace the changes necessary to make AI a part of your business strategy." [level=5] [ref=e364]
          - paragraph [ref=e366]: Don’t let the complexity or costs of AI adoption hold you back. With our fixed monthly cost model, hiring an AI consultant has never been easier or more affordable.
      - generic [ref=e369]:
        - generic:
          - img "hire-ai"
        - generic [ref=e371]:
          - generic [ref=e372]:
            - heading "Hire an AI Consultant Today!" [level=2] [ref=e373]
            - paragraph [ref=e374]: Experience the benefits of cutting-edge AI without the overhead. Let’s transform your business together.
            - link "Get Started" [ref=e375] [cursor=pointer]:
              - /url: /courses/become-agency-ai-certified/
              - text: Get Started
              - img [ref=e377]
          - generic [ref=e379]:
            - heading "Still exploring AI?" [level=2] [ref=e380]
            - paragraph [ref=e382]:
              - text: If you’re not yet ready to take the leap, we strongly recommend enrolling in
              - link "our free course" [ref=e383] [cursor=pointer]:
                - /url: /courses/become-agency-ai-certified/
              - text: . It will provide you with the foundational knowledge needed to understand AI’s potential impact on your business. Once you’re equipped with this knowledge, you’ll be ready to move forward with confidence.
            - link "Enroll Now" [ref=e384] [cursor=pointer]:
              - /url: /courses/become-agency-ai-certified/
              - text: Enroll Now
              - img [ref=e386]
      - generic [ref=e389]:
        - generic [ref=e390]:
          - heading "Get in Touch With Us" [level=2] [ref=e391]
          - paragraph [ref=e392]: We will get back to you in less than 24 hours.
        - generic [ref=e394]:
          - generic:
            - paragraph
          - generic [ref=e395]:
            - generic [ref=e397]:
              - generic [ref=e398]:
                - generic [ref=e399]: Name
                - textbox "Name" [ref=e401]
              - generic [ref=e402]:
                - generic [ref=e403]: Email Address
                - textbox "Email Address" [ref=e405]
              - generic [ref=e406]:
                - generic [ref=e407]: Company Name
                - textbox "Company Name" [ref=e409]
              - generic [ref=e410]:
                - generic [ref=e411]: Your Role
                - textbox "Your Role" [ref=e413]
              - group "How big is your team?" [ref=e414]:
                - generic [ref=e415]: How big is your team?
                - generic [ref=e417]:
                  - generic [ref=e418]:
                    - radio "1-2 people"
                    - generic [ref=e419] [cursor=pointer]: 1-2 people
                  - generic [ref=e420]:
                    - radio "2-10 people"
                    - generic [ref=e421] [cursor=pointer]: 2-10 people
                  - generic [ref=e422]:
                    - radio "10-30 people"
                    - generic [ref=e423] [cursor=pointer]: 10-30 people
                  - generic [ref=e424]:
                    - radio "30-100 people"
                    - generic [ref=e425] [cursor=pointer]: 30-100 people
                  - generic [ref=e426]:
                    - radio "100+ people"
                    - generic [ref=e427] [cursor=pointer]: 100+ people
              - generic [ref=e428]:
                - generic [ref=e429]: What is your biggest AI goal and/or challenge right now?
                - textbox "What is your biggest AI goal and/or challenge right now?" [ref=e431]:
                  - /placeholder: What is your biggest AI goal and/or challenge right now?*
              - group "What AI steps have you taken so far?" [ref=e432]:
                - generic [ref=e433]: What AI steps have you taken so far?
                - generic [ref=e435]:
                  - generic [ref=e436]:
                    - checkbox "Formal AI/prompting training"
                    - generic [ref=e437] [cursor=pointer]: Formal AI/prompting training
                  - generic [ref=e438]:
                    - checkbox "Team/Enterprise ChatGPT accounts"
                    - generic [ref=e439] [cursor=pointer]: Team/Enterprise ChatGPT accounts
                  - generic [ref=e440]:
                    - checkbox "Have an AI Council / Working Group"
                    - generic [ref=e441] [cursor=pointer]: Have an AI Council / Working Group
                  - generic [ref=e442]:
                    - checkbox "Set up AI automations with Zapier or similar"
                    - generic [ref=e443] [cursor=pointer]: Set up AI automations with Zapier or similar
                  - generic [ref=e444]:
                    - checkbox "Set up AI agents"
                    - generic [ref=e445] [cursor=pointer]: Set up AI agents
                  - generic [ref=e446]:
                    - checkbox "Coded custom AI tools"
                    - generic [ref=e447] [cursor=pointer]: Coded custom AI tools
                  - generic [ref=e448]:
                    - checkbox "None (which is OK!)"
                    - generic [ref=e449] [cursor=pointer]: None (which is OK!)
              - group "a" [ref=e450]:
                - generic [ref=e451]: a
                - generic [ref=e454]:
                  - checkbox "Signup for weekly AI newsletter for agencies"
                  - generic [ref=e455] [cursor=pointer]: Signup for weekly AI newsletter for agencies
            - button "Submit" [ref=e457] [cursor=pointer]
      - generic [ref=e460]:
        - generic [ref=e461]:
          - heading "Chat About Your Next Video Project" [level=2] [ref=e464]
          - generic [ref=e465]:
            - paragraph [ref=e466]: Book a quick 30-minute call to chat about your vision and how our editing team can bring it to life.
            - paragraph [ref=e467]: Pick a time that works for you – we’ll handle the rest!
        - iframe [ref=e470]:
          - generic [ref=f3e6]:
            - link "powered by Calendly":
              - /url: https://calendly.com/?utm_campaign=sign_up&utm_medium=badge&utm_source=invitee
              - generic [ref=f3e7] [cursor=pointer]:
                - generic [ref=f3e8]: powered by
                - generic [ref=f3e9]: Calendly
            - generic [ref=f3e11]:
              - heading [level=2]
              - generic [ref=f3e12]:
                - heading "This Calendly URL is not valid." [level=1] [ref=f3e13]
                - generic [ref=f3e14]:
                  - text: If you are the owner of this account, you can
                  - link "log in" [ref=f3e15] [cursor=pointer]:
                    - /url: /app/login?return_to=%2Fhello-e2msolutions%2F30min
                  - text: to find out more.
  - contentinfo [ref=e471]:
    - generic [ref=e473]:
      - generic [ref=e474]:
        - link [ref=e475] [cursor=pointer]:
          - /url: https://qapractical1.sitepreviews.dev/
        - generic [ref=e476]:
          - link "Facebook" [ref=e477] [cursor=pointer]:
            - /url: "#"
            - img "Facebook" [ref=e478]
          - link "Instagram" [ref=e479] [cursor=pointer]:
            - /url: "#"
            - img "Instagram" [ref=e480]
          - link "Twitter" [ref=e481] [cursor=pointer]:
            - /url: "#"
            - img "Twitter" [ref=e482]
          - link "Linkedin" [ref=e483] [cursor=pointer]:
            - /url: "#"
            - img "Linkedin" [ref=e484]
      - generic [ref=e486]:
        - heading "Subscribe to Our Newsletter" [level=3] [ref=e487]
        - paragraph [ref=e488]: Get access to exclusive insights from our community of world-class founders and operators, delivered quarterly to your inbox.
        - generic [ref=e489]:
          - generic:
            - paragraph
          - generic [ref=e490]:
            - generic [ref=e493]:
              - generic [ref=e494]: Email
              - textbox "Email" [ref=e496]
            - button "Subscribe" [ref=e497] [cursor=pointer]
    - paragraph [ref=e500]: Copyright © 2026. Fractional AI Consultant All rights reserved.
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | import { TypographyChecker } from '../utils/typography-checker';
  3  | import { SemanticChecker } from '../utils/semantic-checker';
  4  | import { ComponentChecker } from '../utils/component-checker';
  5  | import { LayoutChecker } from '../utils/layout-checker';
  6  | import { DIFF_THRESHOLD, findSection, loadFigmaTokens, runVisualComparison, setupPage } from '../utils/test-helpers';
  7  | 
  8  | const SECTION_NAME = 'Cost Comparison: Fractional Specialist vs. In-House Hire';
  9  | 
  10 | test.describe(SECTION_NAME, () => {
  11 | 
  12 |   test('visual regression — compare live screenshot with Figma baseline', async ({ page }) => {
  13 |     const { sections } = await setupPage(page);
  14 |     const section = findSection(sections, SECTION_NAME);
  15 |     expect(section, `${SECTION_NAME} locator should be defined`).toBeTruthy();
  16 |     const { diffPercent } = await runVisualComparison(page, section!);
> 17 |     expect(diffPercent).toBeLessThanOrEqual(DIFF_THRESHOLD);
     |                         ^ Error: expect(received).toBeLessThanOrEqual(expected)
  18 |   });
  19 | 
  20 |   test('typography — H2 heading and paragraph font properties', async ({ page }) => {
  21 |     const { sections } = await setupPage(page);
  22 |     const section = findSection(sections, SECTION_NAME);
  23 |     expect(section).toBeTruthy();
  24 |     const results = await new TypographyChecker(page).checkSection(section!.locator, await loadFigmaTokens());
  25 |     for (const r of results) {
  26 |       console.log(`  [${r.element}] ${r.fontSize} | ${r.fontWeight} | ${r.color} — ${r.note}`);
  27 |       expect(parseInt(r.fontSize), `${r.element} font-size should be > 0`).toBeGreaterThan(0);
  28 |     }
  29 |   });
  30 | 
  31 |   test('semantic structure — H2 heading hierarchy and content', async ({ page }) => {
  32 |     const { sections } = await setupPage(page);
  33 |     const section = findSection(sections, SECTION_NAME);
  34 |     expect(section).toBeTruthy();
  35 |     const checker = new SemanticChecker();
  36 |     const results = [
  37 |       await checker.checkHeadingExists(section!.locator, 'h2', SECTION_NAME),
  38 |       await checker.checkHeadingHierarchy(section!.locator, SECTION_NAME),
  39 |       await checker.checkHeadingTextNotEmpty(section!.locator, 'h2')
  40 |     ];
  41 |     for (const r of results) {
  42 |       console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
  43 |       expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
  44 |     }
  45 |   });
  46 | 
  47 |   test('buttons and components — button background color and styles', async ({ page }) => {
  48 |     const { sections } = await setupPage(page);
  49 |     const section = findSection(sections, SECTION_NAME);
  50 |     expect(section).toBeTruthy();
  51 |     const results = await new ComponentChecker(page).checkButtonStyles(section!.locator, SECTION_NAME);
  52 |     for (const r of results) {
  53 |       console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
  54 |       expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
  55 |     }
  56 |   });
  57 | 
  58 |   test('layout and spacing — section padding and no horizontal overflow', async ({ page }) => {
  59 |     const { sections } = await setupPage(page);
  60 |     const section = findSection(sections, SECTION_NAME);
  61 |     expect(section).toBeTruthy();
  62 |     const checker = new LayoutChecker(page);
  63 |     const results = await Promise.all([
  64 |       checker.checkSectionSpacing(section!.locator, SECTION_NAME),
  65 |       checker.checkNoHorizontalOverflow(section!.locator, SECTION_NAME)
  66 |     ]);
  67 |     for (const r of results) {
  68 |       console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
  69 |       expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
  70 |     }
  71 |   });
  72 | 
  73 | });
  74 | 
```