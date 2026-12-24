#include <stdio.h>

int main(void) {
    double income = 0.0;
    double expenses = 0.0;
    double amount = 0.0;
    int choice = 0;

    do {
        printf("\nFinancial Management System\n");
        printf("1. Add Income\n");
        printf("2. Add Expense\n");
        printf("3. Show Summary\n");
        printf("4. Exit\n");
        printf("Enter your choice: ");

        if (scanf("%d", &choice) != 1) {
            printf("Invalid choice.\n");
            int ch;
            while ((ch = getchar()) != '\n' && ch != EOF) {
            }
            continue;
        }

        switch (choice) {
            case 1:
                printf("Enter income amount: ");
                if (scanf("%lf", &amount) == 1 && amount > 0) {
                    income += amount;
                    printf("Income added successfully.\n");
                } else {
                    printf("Please enter a valid amount.\n");
                    int ch;
                    while ((ch = getchar()) != '\n' && ch != EOF) {
                    }
                }
                break;

            case 2:
                printf("Enter expense amount: ");
                if (scanf("%lf", &amount) == 1 && amount > 0) {
                    expenses += amount;
                    printf("Expense added successfully.\n");
                } else {
                    printf("Please enter a valid amount.\n");
                    int ch;
                    while ((ch = getchar()) != '\n' && ch != EOF) {
                    }
                }
                break;

            case 3:
                printf("\nFinancial Summary\n");
                printf("Total Income:   %.2f\n", income);
                printf("Total Expenses: %.2f\n", expenses);
                printf("Balance:        %.2f\n", income - expenses);
                break;

            case 4:
                printf("Goodbye!\n");
                break;

            default:
                printf("Invalid choice. Please try again.\n");
                break;
        }
    } while (choice != 4);

    return 0;
}
