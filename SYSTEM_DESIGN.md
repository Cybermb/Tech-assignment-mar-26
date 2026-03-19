# Preliminary Considerations

The requirements state that the main objective is to create a system that can manage conference bookings using an API. To store booking information, a database will be needed. The objective states that the system does not need a UI, payment processing, email, authentication, or Docker.

Based on the scope, the application will be developed using TypeScript and its ecosystem libraries, and data will be stored in a ~~PostgreSQL~~ SQLite database. These technologies are chosen because I have the most expertise with them. The API will be created using the Hono framework, which is a fast and lightweight alternative to Express. To manage the database, Prisma ORM will be used, mainly to improve developer experience and save time. ~~Tests will be written using Jest.~~ Tests will be written using Bun testing.

For mocking purposes, the database will be seeded with mock data, such as workshops and participants, to be ready to use and test the application.

One of the requirements mentions that when a user is registering for a workshop, they can select up to a maximum of 3 workshops. As a typical public registration system works, the process is usually as follows:
User registers an account → selects workshops → goes through payment → receives confirmation on success.
Therefore, I would like to create API endpoints and a system according to that process:

1. User will create an account with their information.
2. Register for workshops, with a hardcoded limit of 3.
3. Another API will be needed to call payment confirmation, which typically comes from a payment processor.
4. User receives confirmation after successful payment is confirmed.

In case of concurrency, where two users try to book the last spot, the simplest solution would be to use a waitlist. The same system that keeps track of overbooked participants at a workshop can be used as a registration queue. When registering a user for a workshop, put all the users in the same waitlist and keep track of the index value, which is handled by auto-incrementing the value. After that, run a function that checks availability and assigns users to the participant list one at a time. Atomicity can be ensured using database transactions. This part should make the most use of tests.

> ⚠️ Database fields, API endpoints, or concurrency solutions may be added, removed, or changed during development, in case of oversights in design.

</aside>

# Database Design

## Workshops

The Workshop table is used to store general information and the participant list. Date and price fields are used to calculate the refund amount for a participant in case of cancellation. Price is in cents and will be divided by 100 by the application. Limit is used to set the maximum number of participants at a given workshop. The currency field is probably not necessary in this case; however, in a real system, when working with pricing and refunds, a currency field is almost always used.

### Fields

- ID - UUID
- Name - string
- Date - ISO date
- Price cents - integer
- Currency - string (default NOK)
- Limit - integer (default 30)
- Participants - Participants ID relation
- Workshops - Workshops ID relation

## Participants

The Participant table is used to store general information about registered users and to link those users to workshops. Added mobile country code field to distinguish users with mobile numbers from different countries. Company and allergens fields are optional.

- ID - UUID
- Name - string
- Email - string
- Mobile - string
- Mobile country code - string (default +47)
- Company - string | null
- Allergy notice - string | null
- Payments - Payments ID relation
- Workshops - Workshops ID relation

## Payments

This table is used to track payments. Status field with 4 different options is used to track whether payment is still pending, completed, or refunded. Adding additional fields to track paid and refunded amount

- ID - UUID
- Amount Cents - integer
- Refund amount cents - integer
- Status - Enum:
    - Pending
    - Completed
    - Partial refund
    - Full refund
- Workshops - Workshops ID relation
- Participant - Participant ID relation

## Waitlist

This table is used to track users who are registered for a workshop that has been filled. In case of cancellation, a user with the lowest index will be automatically added to the participant list for a specific workshop. Waitlist ID will be used as index, starting from 0 and auto incrementing with each creation.

- ID - integer (auto incremented)
- Workshop - workshop reference
- User - user reference
- ~~Index - integer~~

# API endpoints

## Create user

Input - Name, email, mobile, country code, company, allergy notice

We create a user with their personal details. It can then be used to register for workshops.

## Register workshop

Input - User ID, workshop IDs

When registering user, a payment is created, which must be successfully completed before anything else happens. Maximum 3 workshops at a time.

~~Register user by adding to the participant list. If the workshop is full, the user is added to the waitlist instead. If the user is already registered for a given workshop, then that workshop will be ignored and the user will be notified.~~

## Complete payment

Mock payment processor response and complete payment with status as input. When payment is completed, participant is then added to waitlist. After that, a waitlist processor is triggered. If there is available space for a given workshop, then first user in line gets moved to workshops participant lists and removed from waitlist. Otherwise user stays in waitlist. This ensures there is no concurrency issues.

Input: Payment ID, success (Boolean)

## Cancel Participation

Input: User ID, Workshop ID

Cancel user participation by removing the user from the workshop participant list. Then, trigger adding a participant from the waitlist. Issue a refund to the user based on the price and date of the workshop.

Possible improvements: issue a full refund for a participant that has been in waiting list after workshop has been ended.

## Create workshop

Input: Name, Date, Limit, Price

## Get participants

Input: Workshop ID

Get a list of participants with name and email properties for a specific workshop.

# Tests

No need to waste time on generic tests like creating and getting users and workshops. Instead focus on tests that are important:

- Workshop registration process - after user registration, successful payment response. User should not be able to register for same workshops
- Refund system - payment status should correct with partial and full refunds
- Concurrency for last spot in workshop - 1000 users tries to book last spot at workshop

# Scalability

System is designed to be as simple as possible with no architecture overhead.
In case of massive user growth, some important changes should be made. To ensure system can scale, first we should implement a standalone Postgres database. In addition, an event queue system should be implemented, where registration process logic should be ran in queue worker to ensure multiple API instances do not compete for in user registration concurrency.
