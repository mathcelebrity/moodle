# Security

Please do not report a security problem in a public issue. Write to MathCelebrity through the [contact page](https://www.mathcelebrity.com/contact.php) and say that it is about the Moodle block. Include the versions of the block and of Moodle and the steps that show the problem. Leave out student information.

The newest release gets security fixes.

## How the block is limited

- It opens one fixed address, `https://www.mathcelebrity.com/solver-widget.php`, in a frame. No script from another website runs in the Moodle page.
- From the frame it accepts only a height, only from that website and only from its own frame.
- It sends no Moodle user, course or session data, needs no key or password, and stores nothing in Moodle.
