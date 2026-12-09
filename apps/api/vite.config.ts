export default {
  run: {
    tasks: {
      prepare: {
        command: 'node -e "process.exit(0)"',
        dependsOn: [{ task: "build", from: "dependencies" }],
      },
    },
  },
};
