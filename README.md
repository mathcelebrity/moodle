# MathCelebrity Math Assistant for Moodle

A Moodle block that puts the [MathCelebrity](https://www.mathcelebrity.com) math solver inside your courses. Learners type a problem or enter it with the scientific keyboard, and get the answer with step-by-step work without leaving Moodle.

It needs no MathCelebrity account and no API key.

> **Status: in development.** There is no release to install yet. This README describes the planned v1.0.0. When it is ready, it will appear under [Releases](https://github.com/mathcelebrity/moodle/releases).

**[Try the solver now](https://www.mathcelebrity.com/calculator-widget.php)**: the block shows this same widget.

## What it does

- Shows the MathCelebrity problem box, scientific keyboard and step-by-step solutions in a course block.
- Adjusts its height to fit the solution.
- Offers a link that opens the solver in a new tab, for narrow columns or networks that block frames.
- Uses Moodle's own permissions to decide who can add and see the block.

Version 1 has no hints-only mode, topic restrictions, gradebook sync, assignments or LTI.

## Requirements

- A Moodle site where you can install plugins. The supported Moodle and PHP versions will be listed here once they have been tested.
- Internet access from each learner's browser to `https://www.mathcelebrity.com`. The solver runs there, not on your Moodle server.

## Install

### From the ZIP file

1. Download `block_mathcelebrity-v1.0.0.zip` from [Releases](https://github.com/mathcelebrity/moodle/releases) once it is published.
2. In Moodle, sign in as an administrator and go to **Site administration > Plugins > Install plugins**.
3. Upload the ZIP file and follow the prompts.

Use the release ZIP, not GitHub's **Code > Download ZIP** button. That download has a different folder name, and Moodle needs the folder to be called `mathcelebrity`.

### By hand

1. Unzip the release and copy the `mathcelebrity` folder to your Moodle code:

   | Moodle version | Folder |
   | --- | --- |
   | 5.1 and later | `public/blocks/mathcelebrity` |
   | 5.0 and earlier | `blocks/mathcelebrity` |

   This table shows where Moodle keeps blocks. It is not a list of supported versions.

2. Sign in as an administrator and go to **Site administration > Notifications** to finish.

## Add the block to a course

1. Open the course and turn on **Edit mode**.
2. Open the block drawer and select **Add a block**.
3. Choose **MathCelebrity Math Assistant**.

To check that it works, solve `3x+7=22`. The answer is `x = 5`, with the steps shown.

To remove the block, turn on **Edit mode** and delete it from the block's own menu.

## Free use and limits

The solver is free for up to **1,000 solved problems a month on each website**. After that, learners get a link to solve the problem on MathCelebrity.com. The count starts again on the first day of each month.

The limit is per website, not per course or per learner, so the courses on one Moodle site should be expected to share it. If your school needs more, [contact MathCelebrity](https://www.mathcelebrity.com/contact.php).

## Privacy

Math problems submitted in the block are sent to MathCelebrity for solving. MathCelebrity records each solved problem with the time, device information and IP address, as it does on its own website. See the [privacy policy](https://www.mathcelebrity.com/privacy.php).

The block is designed so that it:

- does not send Moodle names, email addresses, user IDs, grades, course rosters or session details to MathCelebrity
- adds no tables to your Moodle database
- shows learners a short notice that their problems go to MathCelebrity
- describes this data sharing through Moodle's Privacy API

Learners should not type personal information into the problem box. Your school decides whether the block meets its own privacy requirements.

## Use during exams

The block shows full solutions. It is meant for course pages, not quiz attempts, but leaving it off a quiz page does not stop a learner from opening the course or another website. Use your school's own exam controls for that.

## Troubleshooting

| Problem | What to try |
| --- | --- |
| The solver area is blank | Check that your network, browser extensions and Moodle security headers allow a frame from `https://www.mathcelebrity.com`. The link in the block opens the solver in a new tab. |
| The solver is cramped | Use the link in the block to open it in a new tab. |
| Learners see a link instead of a solution | The site may have used its free problems for the month. See [Free use and limits](#free-use-and-limits). |
| The block is not in the **Add a block** list | Check that the plugin is installed and enabled, that you are on a course page, that the block is not already there, and that your role may add blocks. |

## Support

Report a problem or suggest a change in [GitHub Issues](https://github.com/mathcelebrity/moodle/issues). Include your Moodle version, PHP version and browser. Leave out student information.

## How it is built

The plugin's Moodle component name is `block_mathcelebrity`. It shows the hosted widget in a frame and holds only the Moodle integration code. The solver itself is not part of this repository.

## Related

- [MathCelebrity widget](https://github.com/mathcelebrity/widget), for any other website
- [API documentation](https://www.mathcelebrity.com/apidocs.php), for building your own app

## License

The license will be added before the first release.

MathCelebrity Math Assistant is made by MathCelebrity. It is not endorsed by or affiliated with Moodle.
